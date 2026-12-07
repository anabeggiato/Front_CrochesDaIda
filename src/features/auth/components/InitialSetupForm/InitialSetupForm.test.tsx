import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { InitialSetupForm } from './InitialSetupForm';

describe('InitialSetupForm', () => {
  it('renders the bootstrap key only on initial setup', () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <InitialSetupForm />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.getByLabelText('Chave temporária de instalação')).toBeInTheDocument();
    expect(screen.getByText(/12 a 128 caracteres/)).toBeInTheDocument();
  });
});
