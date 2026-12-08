import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { HttpError } from '@/api/client';
import { useDeleteCategory, useUpdateCategory } from '@/features/categories/hooks/useCategories';
import { DeleteCategoryDialog } from './DeleteCategoryDialog';

jest.mock('@/features/categories/hooks/useCategories', () => ({
  useDeleteCategory: jest.fn(),
  useUpdateCategory: jest.fn(),
}));
const mockedDelete = jest.mocked(useDeleteCategory);
const mockedUpdate = jest.mocked(useUpdateCategory);
const category = { id: 'category-id', name: 'Bolsas', description: 'Acessórios', isActive: true };

describe('DeleteCategoryDialog', () => {
  const onClose = jest.fn();
  const onDeleted = jest.fn();
  const onDeactivated = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedDelete.mockReturnValue({ mutateAsync: jest.fn().mockResolvedValue(undefined), isPending: false } as never);
    mockedUpdate.mockReturnValue({ mutateAsync: jest.fn().mockResolvedValue(undefined), isPending: false } as never);
  });

  it('requires confirmation and reports successful deletion', async () => {
    const mutateAsync = jest.fn().mockResolvedValue(undefined);
    mockedDelete.mockReturnValue({ mutateAsync, isPending: false } as never);
    render(<DeleteCategoryDialog category={category} onClose={onClose} onDeleted={onDeleted} onDeactivated={onDeactivated} />);

    expect(screen.getByText(/Deseja excluir a categoria Bolsas/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Excluir categoria' }));
    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith(category.id));
    expect(onDeleted).toHaveBeenCalled();
  });

  it('offers deactivation only for the identified category-in-use conflict', async () => {
    const deleteAsync = jest.fn().mockRejectedValue(new HttpError(409, 'Há produtos usando esta categoria.', 'category_in_use'));
    const updateAsync = jest.fn().mockResolvedValue(undefined);
    mockedDelete.mockReturnValue({ mutateAsync: deleteAsync, isPending: false } as never);
    mockedUpdate.mockReturnValue({ mutateAsync: updateAsync, isPending: false } as never);
    render(<DeleteCategoryDialog category={category} onClose={onClose} onDeleted={onDeleted} onDeactivated={onDeactivated} />);

    fireEvent.click(screen.getByRole('button', { name: 'Excluir categoria' }));
    expect(await screen.findByRole('heading', { name: 'Excluir Bolsas?' })).toBeInTheDocument();
    expect(await screen.findByText('Há produtos usando esta categoria. Em vez de excluir, desative-a.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Desativar categoria' }));

    await waitFor(() => expect(updateAsync).toHaveBeenCalledWith({
      id: category.id,
      payload: { name: category.name, description: category.description, isActive: false },
    }));
    expect(onDeactivated).toHaveBeenCalled();
  });

  it('keeps unexpected failures generic and does not offer deactivation', async () => {
    mockedDelete.mockReturnValue({ mutateAsync: jest.fn().mockRejectedValue(new HttpError(500, 'Erro interno')), isPending: false } as never);
    render(<DeleteCategoryDialog category={category} onClose={onClose} onDeleted={onDeleted} onDeactivated={onDeactivated} />);

    fireEvent.click(screen.getByRole('button', { name: 'Excluir categoria' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Erro interno');
    expect(screen.queryByRole('button', { name: 'Desativar categoria' })).not.toBeInTheDocument();
  });
});
