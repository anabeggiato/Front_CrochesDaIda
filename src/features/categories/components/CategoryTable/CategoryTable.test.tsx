import { fireEvent, render, screen } from '@testing-library/react';
import { CategoryTable } from './CategoryTable';

const category = { id: 'category-1', name: 'Bolsas', description: 'Peças artesanais', isActive: true };

describe('CategoryTable', () => {
  it('renders category fields and invokes row actions with the selected category', () => {
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    render(<CategoryTable categories={[category]} onEdit={onEdit} onDelete={onDelete} />);

    expect(screen.getByRole('row', { name: /Bolsas Peças artesanais Ativa/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(onEdit).toHaveBeenCalledWith(category);
    expect(onDelete).toHaveBeenCalledWith(category);
  });

  it('shows inactive state and an empty-description label', () => {
    render(
      <CategoryTable
        categories={[{ ...category, description: '', isActive: false }]}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />,
    );
    expect(screen.getByText('Sem descrição')).toBeInTheDocument();
    expect(screen.getByText('Inativa')).toBeInTheDocument();
  });
});
