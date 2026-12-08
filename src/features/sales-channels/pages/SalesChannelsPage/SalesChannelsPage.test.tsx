import { fireEvent, render, screen } from '@testing-library/react';
import { useSalesChannelsAdmin } from '@/features/sales-channels/hooks/useSalesChannels';
import { SalesChannelsPage } from './SalesChannelsPage';

jest.mock('@/features/sales-channels/hooks/useSalesChannels', () => ({ useSalesChannelsAdmin: jest.fn() }));
jest.mock('@/features/sales-channels/components/SalesChannelFormDialog', () => ({
  SalesChannelFormDialog: ({ onClose }: { onClose: () => void }) => (
    <div role="dialog" aria-label="Formulário de canal"><button onClick={onClose} type="button">Fechar formulário</button></div>
  ),
}));
jest.mock('@/features/sales-channels/components/DeleteSalesChannelDialog', () => ({
  DeleteSalesChannelDialog: ({ channel }: { channel: { name: string } }) => (
    <div role="dialog" aria-label={`Excluir ${channel.name}`} />
  ),
}));
const mockedUseChannels = jest.mocked(useSalesChannelsAdmin);

describe('SalesChannelsPage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows loading and retryable failure states', () => {
    mockedUseChannels.mockReturnValue({ isPending: true } as never);
    const { rerender } = render(<SalesChannelsPage />);
    expect(screen.getByRole('status', { name: 'Carregando canais' })).toBeInTheDocument();
    const refetch = jest.fn();
    mockedUseChannels.mockReturnValue({ isPending: false, isError: true, refetch } as never);
    rerender(<SalesChannelsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(refetch).toHaveBeenCalled();
  });

  it('offers creation for empty data and opens the form for create and edit', () => {
    mockedUseChannels.mockReturnValue({ isPending: false, isError: false, isSuccess: true, data: [] } as never);
    const { rerender } = render(<SalesChannelsPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar primeiro canal' }));
    expect(screen.getByRole('dialog', { name: 'Formulário de canal' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Fechar formulário' }));

    mockedUseChannels.mockReturnValue({
      isPending: false, isError: false, isSuccess: true,
      data: [{ id: 'channel-1', name: 'Instagram', description: null, isActive: true }],
    } as never);
    rerender(<SalesChannelsPage />);
    expect(screen.getByRole('table')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
    expect(screen.getByRole('dialog', { name: 'Formulário de canal' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    expect(screen.getByRole('dialog', { name: 'Excluir Instagram' })).toBeInTheDocument();
  });
});
