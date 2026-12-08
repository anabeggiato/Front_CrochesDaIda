import { createBrowserRouter, Navigate } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import { RequireSession } from '@/app/router/RequireSession';
import { ProtectedLayout } from '@/app/layout/ProtectedLayout';
import { LoginPage } from '@/features/auth/components/LoginPage';
import { InitialSetupPage } from '@/features/auth/components/InitialSetupPage';
import { OverviewPage } from '@/features/overview/pages/OverviewPage';
import { SalesPage } from '@/features/sales/pages/SalesPage';
import { ProductsPage } from '@/features/products/pages/ProductsPage';
import { CategoriesPage } from '@/features/categories/pages/CategoriesPage';
import { CollectionsPage } from '@/features/collections/pages/CollectionsPage';
import { SalesChannelsPage } from '@/features/sales-channels/pages/SalesChannelsPage';

export const routes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  { path: '/configuracao', element: <InitialSetupPage /> },
  {
    element: <RequireSession />,
    children: [
      {
        element: <ProtectedLayout />,
        children: [
          { path: '/', element: <Navigate to="/visao-geral" replace /> },
          { path: '/visao-geral', element: <OverviewPage /> },
          { path: '/vendas', element: <SalesPage /> },
          { path: '/produtos', element: <ProductsPage /> },
          { path: '/categorias', element: <CategoriesPage /> },
          { path: '/colecoes', element: <CollectionsPage /> },
          { path: '/canais-de-venda', element: <SalesChannelsPage /> },
          { path: '*', element: <Navigate to="/visao-geral" replace /> },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
