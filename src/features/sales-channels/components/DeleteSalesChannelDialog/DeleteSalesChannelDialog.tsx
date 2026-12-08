import { useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { useDeleteSalesChannel } from '@/features/sales-channels/hooks/useSalesChannels';
import type { SalesChannel } from '@/features/sales-channels/types/salesChannels';

type Props = { channel: SalesChannel; onClose: () => void; onDeleted: () => void };

export function DeleteSalesChannelDialog({ channel, onClose, onDeleted }: Props) {
  const deleteMutation = useDeleteSalesChannel();
  const [errorMessage, setErrorMessage] = useState('');

  async function deleteSelectedChannel() {
    setErrorMessage('');
    try {
      await deleteMutation.mutateAsync(channel.id);
      onDeleted();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Não foi possível excluir o canal.');
    }
  }

  return (
    <Modal onClose={onClose} title={`Excluir ${channel.name}?`} subtitle="Confirme esta ação">
      <p className="mb-5 text-sm text-[var(--text-muted)]">Deseja excluir o canal {channel.name}?</p>
      {errorMessage && <p className="mb-4 rounded-xl bg-[var(--danger-bg)] p-3 text-sm text-[#8a2a2a]" role="alert">{errorMessage}</p>}
      <footer className="flex items-center justify-between gap-3">
        <button className="min-h-11 rounded-[14px] border border-[#ddd3e2] bg-white px-5 text-sm font-semibold text-[var(--primary-dark)]" disabled={deleteMutation.isPending} onClick={onClose} type="button">Cancelar</button>
        <button className="min-h-11 rounded-[14px] bg-[var(--danger)] px-5 text-sm font-semibold text-white disabled:opacity-60" disabled={deleteMutation.isPending} onClick={() => void deleteSelectedChannel()} type="button">{deleteMutation.isPending ? 'Excluindo…' : 'Excluir canal'}</button>
      </footer>
    </Modal>
  );
}
