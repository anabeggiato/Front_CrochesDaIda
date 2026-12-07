import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { LoginPage } from './LoginPage';
import { store } from '@/app/store/store';

describe('LoginPage', () => {
  it('shows the login form and does not expose the bootstrap key', () => {
    render(
      <Provider store={store}>
        <QueryClientProvider client={new QueryClient()}>
          <MemoryRouter>
            <LoginPage />
          </MemoryRouter>
        </QueryClientProvider>
      </Provider>,
    );
    expect(screen.getByRole('heading', { name: 'Entrar no painel' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Chave temporária de instalação')).not.toBeInTheDocument();
  });
});
