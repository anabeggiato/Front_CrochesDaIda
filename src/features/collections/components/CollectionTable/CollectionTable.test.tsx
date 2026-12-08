import { fireEvent, render, screen } from '@testing-library/react';
import { CollectionTable } from './CollectionTable';

const collection = { id: 'collection-1', name: 'Verão', slug: 'verao', description: 'Coleção leve', isActive: true };

describe('CollectionTable', () => {
  it('renders the collection fields and invokes row actions', () => {
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    render(<CollectionTable collections={[collection]} onEdit={onEdit} onDelete={onDelete} />);

    expect(screen.getByRole('row', { name: /Verão verao Coleção leve Ativa/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(onEdit).toHaveBeenCalledWith(collection);
    expect(onDelete).toHaveBeenCalledWith(collection);
  });

  it('labels an empty description and inactive collection', () => {
    render(<CollectionTable collections={[{ ...collection, description: '', isActive: false }]} onEdit={jest.fn()} onDelete={jest.fn()} />);
    expect(screen.getByText('Sem descrição')).toBeInTheDocument();
    expect(screen.getByText('Inativa')).toBeInTheDocument();
  });
});
