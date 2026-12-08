import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useDeleteSalesChannel } from '@/features/sales-channels/hooks/useSalesChannels';
import { DeleteSalesChannelDialog } from './DeleteSalesChannelDialog';

jest.mock('@/features/sales-channels/hooks/useSalesChannels', () => ({ useDeleteSalesChannel: jest.fn() }));
const mockedDelete = jest.mocked(useDeleteSalesChannel);
const channel = { id: 'channel-1', name: 'Instagram', description: null, isActive: true };

describe('DeleteSalesChannelDialog', () => {
  const onClose = jest.fn();
  const onDeleted = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedDelete.mockReturnValue({ mutateAsync: jest.fn().mockResolvedValue(undefined), isPending: false } as never);
  });

  it('requires confirmation and reports successful deletion', async () => {
    const mutateAsync = jest.fn().mockResolvedValue(undefined);
    mockedDelete.mockReturnValue({ mutateAsync, isPending: false } as never);
    render(<DeleteSalesChannelDialog channel={channel} onClose={onClose} onDeleted={onDeleted} />);
    expect(screen.getByText(/Deseja excluir o canal Instagram/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Excluir canal' }));
    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith(channel.id));
    expect(onDeleted).toHaveBeenCalled();
  });

  it('keeps the record and shows a recoverable error when deletion fails', async () => {
    mockedDelete.mockReturnValue({ mutateAsync: jest.fn().mockRejectedValue(new Error('Canal vinculado a vendas')), isPending: false } as never);
    render(<DeleteSalesChannelDialog channel={channel} onClose={onClose} onDeleted={onDeleted} />);
    fireEvent.click(screen.getByRole('button', { name: 'Excluir canal' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Canal vinculado a vendas');
    expect(onDeleted).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Excluir Instagram?' })).toBeInTheDocument();
  });

  it('disables actions while the delete request is pending', () => {
    mockedDelete.mockReturnValue({ mutateAsync: jest.fn(), isPending: true } as never);
    render(<DeleteSalesChannelDialog channel={channel} onClose={onClose} onDeleted={onDeleted} />);
    expect(screen.getByRole('button', { name: 'Excluindo…' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
  });
});
