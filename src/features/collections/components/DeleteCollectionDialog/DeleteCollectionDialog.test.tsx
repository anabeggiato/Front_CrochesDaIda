import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useDeleteCollection } from '@/features/collections/hooks/useCollections';
import { DeleteCollectionDialog } from './DeleteCollectionDialog';

jest.mock('@/features/collections/hooks/useCollections', () => ({ useDeleteCollection: jest.fn() }));
const mockedDelete = jest.mocked(useDeleteCollection);
const collection = { id: 'collection-1', name: 'Verão', slug: 'verao', description: '', isActive: true };

describe('DeleteCollectionDialog', () => {
  const onClose = jest.fn();
  const onDeleted = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedDelete.mockReturnValue({ mutateAsync: jest.fn().mockResolvedValue(undefined), isPending: false } as never);
  });

  it('asks for confirmation and reports success', async () => {
    const mutateAsync = jest.fn().mockResolvedValue(undefined);
    mockedDelete.mockReturnValue({ mutateAsync, isPending: false } as never);
    render(<DeleteCollectionDialog collection={collection} onClose={onClose} onDeleted={onDeleted} />);
    fireEvent.click(screen.getByRole('button', { name: 'Excluir coleção' }));
    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith(collection.id));
    expect(onDeleted).toHaveBeenCalled();
  });

  it('keeps the collection and reports API failure', async () => {
    mockedDelete.mockReturnValue({ mutateAsync: jest.fn().mockRejectedValue(new Error('Em uso')), isPending: false } as never);
    render(<DeleteCollectionDialog collection={collection} onClose={onClose} onDeleted={onDeleted} />);
    fireEvent.click(screen.getByRole('button', { name: 'Excluir coleção' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Em uso');
    expect(onDeleted).not.toHaveBeenCalled();
  });
});
