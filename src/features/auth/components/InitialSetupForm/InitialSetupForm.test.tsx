import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, useLocation, type MemoryRouterProps } from 'react-router-dom';
import { InitialSetupForm } from './InitialSetupForm';
import * as authApi from '@/features/auth/api/authApi';
import { HttpError } from '@/api/client';

function renderSetupForm(initialEntries: MemoryRouterProps['initialEntries'] = ['/']) {
  function LocationProbe() {
    const location = useLocation();
    return <output data-testid="current-location">{location.pathname}</output>;
  }

  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}
    >
      <MemoryRouter initialEntries={initialEntries}>
        <InitialSetupForm />
        <LocationProbe />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function fillValidSetupForm(password = 'senha-segura-12') {
  fireEvent.change(screen.getByLabelText('Usuário'), { target: { value: 'ida' } });
  fireEvent.change(screen.getByLabelText('Senha'), { target: { value: password } });
  fireEvent.change(screen.getByLabelText('Chave temporária de instalação'), {
    target: { value: 'chave-instalação' },
  });
}

describe('InitialSetupForm', () => {
  afterEach(() => jest.restoreAllMocks());

  it('renders the bootstrap key only on initial setup and keeps field guidance accessible', () => {
    renderSetupForm();
    expect(screen.getByLabelText('Chave temporária de instalação')).toHaveAttribute(
      'autocomplete',
      'off',
    );
    expect(screen.getByLabelText('Usuário')).toHaveAttribute('autocomplete', 'username');
    expect(screen.getByLabelText('Senha')).toHaveAttribute('autocomplete', 'new-password');
    expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription(
      'Use de 12 a 128 caracteres.',
    );
  });

  it('associates validation errors with invalid fields and enforces the password range', async () => {
    const registerSpy = jest.spyOn(authApi, 'registerInitialUser');
    renderSetupForm();
    fillValidSetupForm('curta');
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta inicial' }));

    await waitFor(() => {
      expect(screen.getByLabelText('Senha')).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription(
        'Use de 12 a 128 caracteres. A senha deve ter de 12 a 128 caracteres.',
      );
    });
    expect(registerSpy).not.toHaveBeenCalled();
  });

  it('shows pending feedback and prevents duplicate submissions', async () => {
    let resolveSetup!: (value: { id: string; username: string }) => void;
    const registerSpy = jest.spyOn(authApi, 'registerInitialUser').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSetup = resolve;
        }),
    );
    renderSetupForm();
    fillValidSetupForm();
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta inicial' }));

    expect(await screen.findByRole('button', { name: 'Configurando…' })).toBeDisabled();
    expect(registerSpy).toHaveBeenCalledTimes(1);
    resolveSetup({ id: 'user-id', username: 'ida' });
    await waitFor(() => expect(screen.getByTestId('current-location')).toHaveTextContent('/login'));
  });

  it.each([
    [401, 'Chave de instalação inválida. Confirme-a com a pessoa responsável pela instalação.'],
    [409, 'A conta inicial já foi criada.'],
    [429, 'Muitas tentativas. Aguarde um minuto e tente novamente.'],
    [0, 'Não foi possível conectar à API.'],
  ])('shows helpful feedback when setup fails with status %s', async (status, message) => {
    jest
      .spyOn(authApi, 'registerInitialUser')
      .mockRejectedValueOnce(new HttpError(status, message));
    renderSetupForm();
    fillValidSetupForm();
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta inicial' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });
});
