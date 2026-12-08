import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useCreateCategory, useUpdateCategory } from '@/features/categories/hooks/useCategories';
import { CategoryFormDialog } from './CategoryFormDialog';

jest.mock('@/features/categories/hooks/useCategories', () => ({
  useCreateCategory: jest.fn(),
  useUpdateCategory: jest.fn(),
}));
const mockedCreate = jest.mocked(useCreateCategory);
const mockedUpdate = jest.mocked(useUpdateCategory);

describe('CategoryFormDialog', () => {
  const onClose = jest.fn();
  const onSaved = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedCreate.mockReturnValue({ mutateAsync: jest.fn().mockResolvedValue({}), isPending: false } as never);
    mockedUpdate.mockReturnValue({ mutateAsync: jest.fn().mockResolvedValue(undefined), isPending: false } as never);
  });

  it('validates a nonblank name and creates an active category', async () => {
    const user = userEvent.setup();
    const mutateAsync = jest.fn().mockResolvedValue({ id: 'category-1', name: 'Bolsas' });
    mockedCreate.mockReturnValue({ mutateAsync, isPending: false } as never);
    render(<CategoryFormDialog onClose={onClose} onSaved={onSaved} />);

    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(await screen.findByText('Informe o nome da categoria.')).toBeInTheDocument();
    expect(mutateAsync).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Nome'), 'Bolsas');
    await user.type(screen.getByLabelText('Descrição'), 'Peças artesanais');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith({
      name: 'Bolsas', description: 'Peças artesanais', isActive: true,
    }));
    expect(onSaved).toHaveBeenCalled();
  });

  it('prefills edit values, sends the active toggle and keeps errors visible', async () => {
    const user = userEvent.setup();
    const mutateAsync = jest.fn().mockRejectedValue(new Error('Falha ao salvar'));
    mockedUpdate.mockReturnValue({ mutateAsync, isPending: false } as never);
    render(
      <CategoryFormDialog
        category={{ id: 'category-1', name: 'Bolsas', description: 'Acessórios', isActive: true }}
        onClose={onClose}
        onSaved={onSaved}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Editar categoria' })).toBeInTheDocument();
    expect(screen.getByLabelText('Nome')).toHaveValue('Bolsas');
    await user.click(screen.getByRole('checkbox', { name: 'Ativa' }));
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Falha ao salvar');
    expect(mutateAsync).toHaveBeenCalledWith({
      id: 'category-1',
      payload: { name: 'Bolsas', description: 'Acessórios', isActive: false },
    });
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('prevents repeated submission while the create request is pending', () => {
    mockedCreate.mockReturnValue({ mutateAsync: jest.fn(), isPending: true } as never);
    render(<CategoryFormDialog onClose={onClose} onSaved={onSaved} />);
    expect(screen.getByRole('button', { name: 'Salvando…' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
  });

  it('closes from the cancel action', () => {
    render(<CategoryFormDialog onClose={onClose} onSaved={onSaved} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onClose).toHaveBeenCalled();
  });
});
