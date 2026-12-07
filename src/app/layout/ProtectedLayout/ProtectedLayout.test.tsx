import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ProtectedLayout } from './ProtectedLayout';
import { store } from '@/app/store/store';

describe('ProtectedLayout', () => {
  it('shows navigation and a local sign-out action', () => {
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Routes>
            <Route element={<ProtectedLayout />}>
              <Route path="/" element={<span>Conteúdo protegido</span>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
  });
});
