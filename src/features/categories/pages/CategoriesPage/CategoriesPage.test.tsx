import { fireEvent, render, screen } from '@testing-library/react';
import { useCategories } from '@/features/categories/hooks/useCategories';
import { CategoriesPage } from './CategoriesPage';

jest.mock('@/features/categories/hooks/useCategories', () => ({ useCategories: jest.fn() }));
jest.mock('@/features/categories/components/CategoryFormDialog', () => ({
  CategoryFormDialog: ({ onSaved }: { onSaved: () => void }) => (
    <div role="dialog" aria-label="Formulário de categoria">
      <button onClick={onSaved} type="button">Salvar categoria</button>
    </div>
  ),
}));
jest.mock('@/features/categories/components/DeleteCategoryDialog', () => ({
  DeleteCategoryDialog: ({ category }: { category: { name: string } }) => (
    <div role="dialog" aria-label={`Excluir ${category.name}`} />
  ),
}));
const mockedUseCategories = jest.mocked(useCategories);

describe('CategoriesPage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows the loading state', () => {
    mockedUseCategories.mockReturnValue({ isPending: true } as never);
    render(<CategoriesPage />);
    expect(screen.getByRole('status', { name: 'Carregando categorias' })).toBeInTheDocument();
  });

  it('shows a recoverable error and retries the query', () => {
    const refetch = jest.fn();
    mockedUseCategories.mockReturnValue({ isPending: false, isError: true, refetch } as never);
    render(<CategoriesPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(refetch).toHaveBeenCalled();
  });

  it('offers first-category creation for an empty list', () => {
    mockedUseCategories.mockReturnValue({ isPending: false, isError: false, isSuccess: true, data: [] } as never);
    render(<CategoriesPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar primeira categoria' }));
    expect(screen.getByRole('dialog', { name: 'Formulário de categoria' })).toBeInTheDocument();
  });

  it('renders the complete list in the table', () => {
    mockedUseCategories.mockReturnValue({
      isPending: false,
      isError: false,
      isSuccess: true,
      data: [{ id: 'category-1', name: 'Bolsas', description: '', isActive: true }],
    } as never);
    render(<CategoriesPage />);
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('Bolsas')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
    expect(screen.getByRole('dialog', { name: 'Formulário de categoria' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(screen.getByRole('dialog', { name: 'Excluir Bolsas' })).toBeInTheDocument();
  });
});
