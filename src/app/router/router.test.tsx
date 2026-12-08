import { OverviewPage } from '@/features/overview/pages/OverviewPage';
import { SalesPage } from '@/features/sales/pages/SalesPage';
import { ProductsPage } from '@/features/products/pages/ProductsPage';
import { CategoriesPage } from '@/features/categories/pages/CategoriesPage';
import { CollectionsPage } from '@/features/collections/pages/CollectionsPage';
import { SalesChannelsPage } from '@/features/sales-channels/pages/SalesChannelsPage';
import { ProtectedLayout } from '@/app/layout/ProtectedLayout';
import { RequireSession } from '@/app/router/RequireSession';
import { isValidElement } from 'react';
import type { RouteObject } from 'react-router-dom';
import { routes } from './router';

function findRoute(
  path: string,
  routeList: RouteObject[] = routes,
  ancestors: unknown[] = [],
): unknown[] | null {
  for (const route of routeList) {
    const component = isValidElement(route.element) ? route.element.type : undefined;
    const nextAncestors = [...ancestors, component];
    if (route.path === path) return [component, ...ancestors];
    if (route.children) {
      const match = findRoute(path, route.children, nextAncestors);
      if (match) return match;
    }
  }
  return null;
}

describe('protected overview route', () => {
  it('mounts the overview page inside the session guard and protected layout', () => {
    const routeComponents = findRoute('/visao-geral');

    expect(routeComponents).toContain(OverviewPage);
    expect(routeComponents).toContain(RequireSession);
    expect(routeComponents).toContain(ProtectedLayout);
  });
});

describe('protected sales route', () => {
  it('mounts the sales page inside the session guard and protected layout', () => {
    const routeComponents = findRoute('/vendas');
    expect(routeComponents).toContain(SalesPage);
    expect(routeComponents).toContain(RequireSession);
    expect(routeComponents).toContain(ProtectedLayout);
  });
});

describe('protected products route', () => {
  it('mounts the products page inside the session guard and protected layout', () => {
    const routeComponents = findRoute('/produtos');
    expect(routeComponents).toContain(ProductsPage);
    expect(routeComponents).toContain(RequireSession);
    expect(routeComponents).toContain(ProtectedLayout);
  });
});

describe.each([
  ['/categorias', CategoriesPage],
  ['/colecoes', CollectionsPage],
  ['/canais-de-venda', SalesChannelsPage],
])('protected route %s', (path, Page) => {
  it('mounts the page inside the session guard and protected layout', () => {
    const routeComponents = findRoute(path as string);
    expect(routeComponents).toContain(Page);
    expect(routeComponents).toContain(RequireSession);
    expect(routeComponents).toContain(ProtectedLayout);
  });
});
