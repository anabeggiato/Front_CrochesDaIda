import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { RequireSession } from './RequireSession';
import { authReducer } from '@/features/auth/model/authSlice';

describe('RequireSession', () => {
  it('redirects unauthenticated visitors to login while preserving their requested route', () => {
    function LoginDestination() {
      const location = useLocation();
      const from = (location.state as { from?: { pathname?: string } } | null)?.from;
      return <p>Login para {from?.pathname}</p>;
    }

    const testStore = configureStore({
      reducer: { auth: authReducer },
      preloadedState: { auth: { expiresAt: '', isAuthenticated: false, expired: false } },
    });
    render(
      <Provider store={testStore}>
        <MemoryRouter initialEntries={['/visao-geral']}>
          <Routes>
            <Route path="/login" element={<LoginDestination />} />
            <Route element={<RequireSession />}>
              <Route path="/visao-geral" element={<p>Privado</p>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByText('Login para /visao-geral')).toBeInTheDocument();
    expect(screen.queryByText('Privado')).not.toBeInTheDocument();
  });

  it('redirects an unauthenticated products visitor to login', () => {
    const testStore = configureStore({
      reducer: { auth: authReducer },
      preloadedState: { auth: { expiresAt: '', isAuthenticated: false, expired: false } },
    });
    render(
      <Provider store={testStore}>
        <MemoryRouter initialEntries={['/produtos']}>
          <Routes>
            <Route path="/login" element={<p>Login de produtos</p>} />
            <Route element={<RequireSession />}>
              <Route path="/produtos" element={<p>Produtos privados</p>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByText('Login de produtos')).toBeInTheDocument();
    expect(screen.queryByText('Produtos privados')).not.toBeInTheDocument();
  });

  it.each(['/categorias', '/colecoes', '/canais-de-venda'])(
    'redirects an unauthenticated visitor from %s to login with the requested path',
    (path) => {
      function LoginDestination() {
        const location = useLocation();
        const from = (location.state as { from?: { pathname?: string } } | null)?.from;
        return <p>Login para {from?.pathname}</p>;
      }
      const testStore = configureStore({
        reducer: { auth: authReducer },
        preloadedState: { auth: { expiresAt: '', isAuthenticated: false, expired: false } },
      });
      render(
        <Provider store={testStore}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/login" element={<LoginDestination />} />
              <Route element={<RequireSession />}>
                <Route path={path} element={<p>Conteúdo privado</p>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </Provider>,
      );
      expect(screen.getByText(`Login para ${path}`)).toBeInTheDocument();
      expect(screen.queryByText('Conteúdo privado')).not.toBeInTheDocument();
    },
  );
});
