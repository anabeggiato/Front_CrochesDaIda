import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, useLocation, type MemoryRouterProps } from 'react-router-dom';
import { LoginForm } from './LoginForm';
import { store } from '@/app/store/store';
import * as authApi from '@/features/auth/api/authApi';
import { HttpError } from '@/api/client';

function renderLoginForm(initialEntries: MemoryRouterProps['initialEntries'] = ['/']) {
  function LocationProbe() {
    const location = useLocation();
    return <output data-testid="current-location">{location.pathname + location.search}</output>;
  }

  return render(
    <Provider store={store}>
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}
      >
        <MemoryRouter initialEntries={initialEntries}>
          <LoginForm />
          <LocationProbe />
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>,
  );
}

describe('LoginForm', () => {
  it('renders username and password fields', () => {
    renderLoginForm();
    expect(screen.getByLabelText('Usuário')).toBeInTheDocument();
    expect(screen.getByLabelText('Senha')).toBeInTheDocument();
  });

  it('associates validation messages with their fields', async () => {
    renderLoginForm();

    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => {
      expect(screen.getByLabelText('Usuário')).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByLabelText('Usuário')).toHaveAccessibleDescription(
        'Informe um usuário válido.',
      );
      expect(screen.getByLabelText('Senha')).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('Informe sua senha.');
    });
  });

  it('shows pending feedback and prevents duplicate submissions', async () => {
    let resolveLogin!: (value: {
      accessToken: string;
      tokenType: string;
      expiresAt: string;
    }) => void;
    const loginSpy = jest.spyOn(authApi, 'login').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveLogin = resolve;
        }),
    );
    renderLoginForm();
    fireEvent.change(screen.getByLabelText('Usuário'), { target: { value: 'ida' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('button', { name: 'Entrando…' })).toBeDisabled();
    expect(loginSpy).toHaveBeenCalledTimes(1);
    resolveLogin({ accessToken: 'token', tokenType: 'Bearer', expiresAt: '2099-01-01T00:00:00Z' });
    await waitFor(() =>
      expect(screen.getByTestId('current-location')).toHaveTextContent('/visao-geral'),
    );
    loginSpy.mockRestore();
  });

  it.each([
    [401, 'Usuário ou senha inválidos.'],
    [429, 'Muitas tentativas. Aguarde um minuto e tente novamente.'],
    [0, 'Não foi possível conectar à API.'],
  ])('shows a helpful message when login fails with status %s', async (status, message) => {
    jest.spyOn(authApi, 'login').mockRejectedValueOnce(new HttpError(status, message));
    renderLoginForm();
    fireEvent.change(screen.getByLabelText('Usuário'), { target: { value: 'ida' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    jest.restoreAllMocks();
  });

  it('returns to the requested route after successful login', async () => {
    jest.spyOn(authApi, 'login').mockResolvedValueOnce({
      accessToken: 'token',
      tokenType: 'Bearer',
      expiresAt: '2099-01-01T00:00:00Z',
    });
    renderLoginForm([
      { pathname: '/login', state: { from: { pathname: '/produtos', search: '?q=fio' } } },
    ]);
    fireEvent.change(screen.getByLabelText('Usuário'), { target: { value: 'ida' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() =>
      expect(screen.getByTestId('current-location')).toHaveTextContent('/produtos?q=fio'),
    );
    jest.restoreAllMocks();
  });
});
