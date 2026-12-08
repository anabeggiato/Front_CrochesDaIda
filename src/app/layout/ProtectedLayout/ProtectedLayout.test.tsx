import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { ProtectedLayout } from './ProtectedLayout';
import { authReducer } from '@/features/auth/model/authSlice';
import { removeSession, writeSession } from '@/features/auth/lib/sessionStorage';

function createTestStore() {
  return configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: { isAuthenticated: true, expiresAt: '2099-01-01T00:00:00.000Z', expired: false },
    },
  });
}

function CurrentPath() {
  const location = useLocation();
  return <span>Rota atual: {location.pathname}</span>;
}

describe('ProtectedLayout', () => {
  it('shows navigation and a local sign-out action', () => {
    const testStore = createTestStore();
    writeSession({
      accessToken: 'test-token',
      tokenType: 'Bearer',
      expiresAt: '2099-01-01T00:00:00.000Z',
    });
    render(
      <Provider store={testStore}>
        <MemoryRouter initialEntries={['/vendas']}>
          <Routes>
            <Route element={<ProtectedLayout />}>
              <Route path="/vendas" element={<span>Conteúdo protegido</span>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
    const salesLink = screen.getByRole('link', { name: 'Vendas' });
    expect(salesLink).toHaveAttribute('aria-current', 'page');
    expect(salesLink.className).toContain('bg-[var(--tint)]');
    expect(screen.getByText(/Sessão expira em/)).toBeInTheDocument();
    removeSession();
  });

  it('highlights Produtos when its protected route is active', () => {
    const testStore = createTestStore();
    writeSession({
      accessToken: 'test-token',
      tokenType: 'Bearer',
      expiresAt: '2099-01-01T00:00:00.000Z',
    });
    render(
      <Provider store={testStore}>
        <MemoryRouter initialEntries={['/produtos']}>
          <Routes>
            <Route element={<ProtectedLayout />}>
              <Route path="/produtos" element={<span>Produtos protegidos</span>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    const productsLink = screen.getByRole('link', { name: 'Produtos' });
    expect(productsLink).toHaveAttribute('aria-current', 'page');
    expect(productsLink.className).toContain('bg-[var(--tint)]');
    expect(screen.getByText('Produtos protegidos')).toBeInTheDocument();
    removeSession();
  });

  it.each([
    ['/categorias', 'Categorias', 'Categorias protegidas'],
    ['/colecoes', 'Coleções', 'Coleções protegidas'],
    ['/canais-de-venda', 'Canais de venda', 'Canais protegidos'],
  ])('highlights %s in the protected navigation', (path, label, content) => {
    const testStore = createTestStore();
    writeSession({ accessToken: 'test-token', tokenType: 'Bearer', expiresAt: '2099-01-01T00:00:00.000Z' });
    render(
      <Provider store={testStore}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route element={<ProtectedLayout />}>
              <Route path={path} element={<span>{content}</span>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>,
    );
    const link = screen.getByRole('link', { name: label });
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link.className).toContain('bg-[var(--tint)]');
    expect(screen.getByText(content)).toBeInTheDocument();
    removeSession();
  });

  it('clears the local session and returns to login when signing out', () => {
    const testStore = createTestStore();
    writeSession({
      accessToken: 'test-token',
      tokenType: 'Bearer',
      expiresAt: '2099-01-01T00:00:00.000Z',
    });
    render(
      <Provider store={testStore}>
        <MemoryRouter initialEntries={['/visao-geral']}>
          <Routes>
            <Route element={<ProtectedLayout />}>
              <Route path="/visao-geral" element={<span>Conteúdo protegido</span>} />
            </Route>
            <Route path="/login" element={<CurrentPath />} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Sair' }));

    expect(screen.getByText('Rota atual: /login')).toBeInTheDocument();
    expect(testStore.getState().auth.isAuthenticated).toBe(false);
    expect(window.sessionStorage.length).toBe(0);
  });
});
