import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useCreateCollection, useUpdateCollection } from '@/features/collections/hooks/useCollections';
import { CollectionFormDialog } from './CollectionFormDialog';

jest.mock('@/features/collections/hooks/useCollections', () => ({ useCreateCollection: jest.fn(), useUpdateCollection: jest.fn() }));
const mockedCreate = jest.mocked(useCreateCollection);
const mockedUpdate = jest.mocked(useUpdateCollection);

describe('CollectionFormDialog', () => {
  const onClose = jest.fn();
  const onSaved = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedCreate.mockReturnValue({ mutateAsync: jest.fn().mockResolvedValue({}), isPending: false } as never);
    mockedUpdate.mockReturnValue({ mutateAsync: jest.fn().mockResolvedValue(undefined), isPending: false } as never);
  });

  it('suggests a slug from the name and submits the confirmed fields', async () => {
    const user = userEvent.setup();
    const mutateAsync = jest.fn().mockResolvedValue({ id: 'collection-1' });
    mockedCreate.mockReturnValue({ mutateAsync, isPending: false } as never);
    render(<CollectionFormDialog onClose={onClose} onSaved={onSaved} />);

    await user.type(screen.getByLabelText('Nome'), 'Coleção de Verão');
    expect(screen.getByLabelText('Slug')).toHaveValue('colecao-de-verao');
    await user.type(screen.getByLabelText('Descrição'), 'Peças leves');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith({
      name: 'Coleção de Verão', slug: 'colecao-de-verao', description: 'Peças leves', isActive: true,
    }));
    expect(onSaved).toHaveBeenCalled();
  });

  it('preserves a manually edited slug while the name changes', async () => {
    const user = userEvent.setup();
    render(<CollectionFormDialog onClose={onClose} onSaved={onSaved} />);
    await user.type(screen.getByLabelText('Nome'), 'Verão');
    await user.clear(screen.getByLabelText('Slug'));
    await user.type(screen.getByLabelText('Slug'), 'colecao-especial');
    await user.type(screen.getByLabelText('Nome'), ' 2026');
    expect(screen.getByLabelText('Slug')).toHaveValue('colecao-especial');
  });

  it('prefills edit values, updates name and active state, and keeps API errors visible', async () => {
    const user = userEvent.setup();
    const mutateAsync = jest.fn().mockRejectedValue(new Error('Falha ao salvar coleção'));
    mockedUpdate.mockReturnValue({ mutateAsync, isPending: false } as never);
    render(<CollectionFormDialog
      collection={{ id: 'collection-1', name: 'Verão', slug: 'verao', description: 'Leve', isActive: true }}
      onClose={onClose}
      onSaved={onSaved}
    />);

    await user.clear(screen.getByLabelText('Nome'));
    await user.type(screen.getByLabelText('Nome'), 'Inverno');
    expect(screen.getByLabelText('Slug')).toHaveValue('inverno');
    await user.click(screen.getByRole('checkbox', { name: 'Ativa' }));
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Falha ao salvar coleção');
    expect(mutateAsync).toHaveBeenCalledWith({
      id: 'collection-1', payload: { name: 'Inverno', slug: 'inverno', description: 'Leve', isActive: false },
    });
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('disables duplicate submissions while saving', () => {
    mockedCreate.mockReturnValue({ mutateAsync: jest.fn(), isPending: true } as never);
    render(<CollectionFormDialog onClose={onClose} onSaved={onSaved} />);
    expect(screen.getByRole('button', { name: 'Salvando…' })).toBeDisabled();
  });

  it('supports canceling the form', () => {
    render(<CollectionFormDialog onClose={onClose} onSaved={onSaved} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onClose).toHaveBeenCalled();
  });
});
