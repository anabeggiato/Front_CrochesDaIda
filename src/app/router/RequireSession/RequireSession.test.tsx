import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { RequireSession } from './RequireSession';
import { authReducer } from '@/features/auth/model/authSlice';

describe('RequireSession', () => {
  it('redirects unauthenticated visitors to login', () => {
    const testStore = configureStore({
      reducer: { auth: authReducer },
      preloadedState: { auth: { expiresAt: '', isAuthenticated: false, expired: false } },
    });
    render(
      <Provider store={testStore}>
        <MemoryRouter initialEntries={['/visao-geral']}>
          <Routes>
            <Route path="/login" element={<p>Login</p>} />
            <Route element={<RequireSession />}>
              <Route path="/visao-geral" element={<p>Privado</p>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.queryByText('Privado')).not.toBeInTheDocument();
  });
});
