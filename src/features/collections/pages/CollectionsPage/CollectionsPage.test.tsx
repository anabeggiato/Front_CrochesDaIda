import { fireEvent, render, screen } from '@testing-library/react';
import { useCollections } from '@/features/collections/hooks/useCollections';
import { CollectionsPage } from './CollectionsPage';

jest.mock('@/features/collections/hooks/useCollections', () => ({ useCollections: jest.fn() }));
jest.mock('@/features/collections/components/CollectionFormDialog', () => ({
  CollectionFormDialog: ({ onClose }: { onClose: () => void }) => (
    <div role="dialog" aria-label="Formulário de coleção">
      <button onClick={onClose} type="button">Fechar formulário</button>
    </div>
  ),
}));
jest.mock('@/features/collections/components/DeleteCollectionDialog', () => ({
  DeleteCollectionDialog: ({ collection }: { collection: { name: string } }) => (
    <div role="dialog" aria-label={`Excluir ${collection.name}`} />
  ),
}));
const mockedUseCollections = jest.mocked(useCollections);

describe('CollectionsPage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows loading and retryable error states', () => {
    mockedUseCollections.mockReturnValue({ isPending: true } as never);
    const { rerender } = render(<CollectionsPage />);
    expect(screen.getByRole('status', { name: 'Carregando coleções' })).toBeInTheDocument();

    const refetch = jest.fn();
    mockedUseCollections.mockReturnValue({ isPending: false, isError: true, refetch } as never);
    rerender(<CollectionsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(refetch).toHaveBeenCalled();
  });

  it('offers creation for an empty list and renders loaded rows with actions', () => {
    mockedUseCollections.mockReturnValue({ isPending: false, isError: false, isSuccess: true, data: [] } as never);
    const { rerender } = render(<CollectionsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar primeira coleção' }));
    expect(screen.getByRole('dialog', { name: 'Formulário de coleção' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Fechar formulário' }));

    mockedUseCollections.mockReturnValue({
      isPending: false, isError: false, isSuccess: true,
      data: [{ id: 'collection-1', name: 'Verão', slug: 'verao', description: '', isActive: true }],
    } as never);
    rerender(<CollectionsPage />);
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('verao')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
    expect(screen.getByRole('dialog', { name: 'Formulário de coleção' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Fechar formulário' }));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(screen.getByRole('dialog', { name: 'Excluir Verão' })).toBeInTheDocument();
  });
});
