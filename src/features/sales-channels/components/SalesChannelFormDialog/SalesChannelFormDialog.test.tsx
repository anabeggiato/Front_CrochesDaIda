import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useCreateSalesChannel, useUpdateSalesChannel } from '@/features/sales-channels/hooks/useSalesChannels';
import { SalesChannelFormDialog } from './SalesChannelFormDialog';

jest.mock('@/features/sales-channels/hooks/useSalesChannels', () => ({ useCreateSalesChannel: jest.fn(), useUpdateSalesChannel: jest.fn() }));
const mockedCreate = jest.mocked(useCreateSalesChannel);
const mockedUpdate = jest.mocked(useUpdateSalesChannel);

describe('SalesChannelFormDialog', () => {
  const onClose = jest.fn();
  const onSaved = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockedCreate.mockReturnValue({ mutateAsync: jest.fn().mockResolvedValue({}), isPending: false } as never);
    mockedUpdate.mockReturnValue({ mutateAsync: jest.fn().mockResolvedValue(undefined), isPending: false } as never);
  });

  it('validates and creates a channel with optional description and active default', async () => {
    const user = userEvent.setup();
    const mutateAsync = jest.fn().mockResolvedValue({ id: 'channel-1', name: 'Instagram' });
    mockedCreate.mockReturnValue({ mutateAsync, isPending: false } as never);
    render(<SalesChannelFormDialog onClose={onClose} onSaved={onSaved} />);

    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(await screen.findByText('Informe o nome do canal.')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Nome'), 'Instagram');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith({ name: 'Instagram', description: '', isActive: true }));
    expect(onSaved).toHaveBeenCalled();
  });

  it('maps null description to an empty edit field and reports update failures', async () => {
    const user = userEvent.setup();
    const mutateAsync = jest.fn().mockRejectedValue(new Error('Falha ao atualizar'));
    mockedUpdate.mockReturnValue({ mutateAsync, isPending: false } as never);
    render(<SalesChannelFormDialog
      channel={{ id: 'channel-1', name: 'Instagram', description: null, isActive: true }}
      onClose={onClose}
      onSaved={onSaved}
    />);

    expect(screen.getByLabelText('Descrição')).toHaveValue('');
    await user.click(screen.getByRole('checkbox', { name: 'Ativo' }));
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Falha ao atualizar');
    expect(mutateAsync).toHaveBeenCalledWith({
      id: 'channel-1', payload: { name: 'Instagram', description: '', isActive: false },
    });
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('disables submit while pending and supports cancellation', () => {
    mockedCreate.mockReturnValue({ mutateAsync: jest.fn(), isPending: true } as never);
    const { rerender } = render(<SalesChannelFormDialog onClose={onClose} onSaved={onSaved} />);
    expect(screen.getByRole('button', { name: 'Salvando…' })).toBeDisabled();
    mockedCreate.mockReturnValue({ mutateAsync: jest.fn(), isPending: false } as never);
    rerender(<SalesChannelFormDialog onClose={onClose} onSaved={onSaved} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onClose).toHaveBeenCalled();
  });
});
