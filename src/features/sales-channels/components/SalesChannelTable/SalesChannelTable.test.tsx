import { fireEvent, render, screen } from '@testing-library/react';
import { SalesChannelTable } from './SalesChannelTable';

const channel = { id: 'channel-1', name: 'Instagram', description: 'Direct', isActive: true };

describe('SalesChannelTable', () => {
  it('shows channel fields and invokes row actions', () => {
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    render(<SalesChannelTable channels={[channel]} onEdit={onEdit} onDelete={onDelete} />);
    expect(screen.getByRole('row', { name: /Instagram Direct Ativo/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(onEdit).toHaveBeenCalledWith(channel);
    expect(onDelete).toHaveBeenCalledWith(channel);
  });

  it('presents null descriptions and inactive state accessibly', () => {
    render(<SalesChannelTable channels={[{ ...channel, description: null, isActive: false }]} onEdit={jest.fn()} onDelete={jest.fn()} />);
    expect(screen.getByText('Sem descrição')).toBeInTheDocument();
    expect(screen.getByText('Inativo')).toBeInTheDocument();
  });
});
