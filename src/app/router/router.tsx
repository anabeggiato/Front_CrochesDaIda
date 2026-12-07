import { createBrowserRouter, Navigate } from 'react-router-dom';
import { App } from '@/App';
import { RequireSession } from '@/app/router/RequireSession';
import { ProtectedLayout } from '@/app/layout/ProtectedLayout';
import { LoginPage } from '@/features/auth/components/LoginPage';
import { InitialSetupPage } from '@/features/auth/components/InitialSetupPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/configuracao', element: <InitialSetupPage /> },
  {
    element: <RequireSession />,
    children: [
      {
        element: <ProtectedLayout />,
        children: [
          { path: '/', element: <Navigate to="/visao-geral" replace /> },
          { path: '/visao-geral', element: <App /> },
          { path: '*', element: <Navigate to="/visao-geral" replace /> },
        ],
      },
    ],
  },
]);
