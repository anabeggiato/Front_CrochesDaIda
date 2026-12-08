import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import * as productApi from '@/features/products/api/productsApi';
import * as categoryApi from '@/features/categories/api/categoriesApi';
import * as collectionApi from '@/features/collections/api/collectionsApi';
import * as salesApi from '@/features/sales/api/salesApi';
import * as channelApi from '@/features/sales-channels/api/salesChannelsApi';
import { ProductsPage } from '@/features/products/pages/ProductsPage/ProductsPage';
import { CategoriesPage } from '@/features/categories/pages/CategoriesPage/CategoriesPage';
import { CollectionsPage } from '@/features/collections/pages/CollectionsPage/CollectionsPage';
import { SalesChannelsPage } from '@/features/sales-channels/pages/SalesChannelsPage/SalesChannelsPage';
import { SaleWizardDialog } from '@/features/sales/components/SaleWizardDialog/SaleWizardDialog';

jest.mock('@/features/products/api/productsApi', () => ({
  createProduct: jest.fn(), deleteProduct: jest.fn(), getCategories: jest.fn(),
  getCollections: jest.fn(), getProducts: jest.fn(), updateProduct: jest.fn(), updateProductStock: jest.fn(),
}));
jest.mock('@/features/categories/api/categoriesApi', () => ({
  createCategory: jest.fn(), deleteCategory: jest.fn(), getCategories: jest.fn(), updateCategory: jest.fn(),
}));
jest.mock('@/features/collections/api/collectionsApi', () => ({
  createCollection: jest.fn(), deleteCollection: jest.fn(), getCollections: jest.fn(), updateCollection: jest.fn(),
}));
jest.mock('@/features/sales/api/salesApi', () => ({
  cancelSale: jest.fn(), createSale: jest.fn(), getProducts: jest.fn(), getSale: jest.fn(),
  getSales: jest.fn(), getSalesChannels: jest.fn(), updateSale: jest.fn(),
}));
jest.mock('@/features/sales-channels/api/salesChannelsApi', () => ({
  createSalesChannel: jest.fn(), deleteSalesChannel: jest.fn(), getSalesChannels: jest.fn(), updateSalesChannel: jest.fn(),
}));

const ids = {
  product: '00000000-0000-4000-8000-000000000001',
  category: '00000000-0000-4000-8000-000000000002',
  collection: '00000000-0000-4000-8000-000000000003',
  channel: '00000000-0000-4000-8000-000000000004',
};

describe('catalogue cache integration', () => {
  it('refreshes product labels and sale channel options after catalogue edits', async () => {
    let category = { id: ids.category, name: 'Bolsas', description: '', isActive: true };
    let collection = { id: ids.collection, name: 'Verão', slug: 'verao', description: '', isActive: true };
    let channel = { id: ids.channel, name: 'Instagram', description: '', isActive: true };
    const product = {
      id: ids.product, name: 'Bolsa', description: '', categoryId: ids.category,
      collectionId: ids.collection, price: 10, stockQuantity: 1, isAvailable: true,
      height: 10, width: 10, weight: 10,
    };
    jest.mocked(productApi.getProducts).mockResolvedValue([product] as never);
    jest.mocked(productApi.getCategories).mockImplementation(async () => [category] as never);
    jest.mocked(categoryApi.getCategories).mockImplementation(async () => [category] as never);
    jest.mocked(productApi.getCollections).mockImplementation(async () => [collection] as never);
    jest.mocked(collectionApi.getCollections).mockImplementation(async () => [collection] as never);
    jest.mocked(salesApi.getSalesChannels).mockImplementation(async () => [channel] as never);
    jest.mocked(channelApi.getSalesChannels).mockImplementation(async () => [channel] as never);
    jest.mocked(salesApi.getProducts).mockResolvedValue([] as never);
    jest.mocked(categoryApi.updateCategory).mockImplementation(async (_id, payload) => { category = { ...category, ...payload }; });
    jest.mocked(collectionApi.updateCollection).mockImplementation(async (_id, payload) => { collection = { ...collection, ...payload }; });
    jest.mocked(channelApi.updateSalesChannel).mockImplementation(async (_id, payload) => { channel = { ...channel, ...payload }; });

    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    render(<QueryClientProvider client={client}>
      <ProductsPage />
      <CategoriesPage />
      <CollectionsPage />
      <SalesChannelsPage />
      <SaleWizardDialog onClose={jest.fn()} onSuccess={jest.fn()} />
    </QueryClientProvider>);

    await screen.findByText('Bolsas');
    expect(screen.getAllByText('Verão').length).toBeGreaterThan(0);
    expect(await screen.findByRole('option', { name: 'Instagram' })).toBeInTheDocument();

    const categoriesSection = screen.getByRole('heading', { name: 'Categorias' }).closest('section')!;
    fireEvent.click(within(categoriesSection).getByRole('button', { name: 'Editar' }));
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Acessórios' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Salvar' })[0]);
    await waitFor(() => expect(screen.getByText('Acessórios')).toBeInTheDocument());

    const collectionsSection = screen.getByRole('heading', { name: 'Coleções' }).closest('section')!;
    fireEvent.click(within(collectionsSection).getByRole('button', { name: 'Editar' }));
    fireEvent.change(await screen.findByLabelText('Nome'), { target: { value: 'Outono' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Salvar' })[0]);
    await waitFor(() => expect(screen.getByText('Outono')).toBeInTheDocument());

    const channelsSection = screen.getByRole('heading', { name: 'Canais de venda' }).closest('section')!;
    fireEvent.click(within(channelsSection).getByRole('button', { name: 'Editar' }));
    fireEvent.click(await screen.findByLabelText('Ativo'));
    fireEvent.click(screen.getAllByRole('button', { name: 'Salvar' }).at(-1)!);
    await waitFor(() => expect(screen.queryByRole('option', { name: 'Instagram' })).not.toBeInTheDocument());
  });
});
