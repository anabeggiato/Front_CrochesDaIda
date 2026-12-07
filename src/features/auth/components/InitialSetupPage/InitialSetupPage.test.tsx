import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { InitialSetupPage } from './InitialSetupPage';

describe('InitialSetupPage', () => {
  it('provides the installation account form on its separate route', () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <InitialSetupPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.getByRole('heading', { name: 'Configuração inicial' })).toBeInTheDocument();
    expect(screen.getByLabelText('Chave temporária de instalação')).toBeInTheDocument();
  });
});
