import { useState } from 'react';
import { SalesChannelFormDialog } from '@/features/sales-channels/components/SalesChannelFormDialog';
import { SalesChannelTable } from '@/features/sales-channels/components/SalesChannelTable';
import { DeleteSalesChannelDialog } from '@/features/sales-channels/components/DeleteSalesChannelDialog';
import { useSalesChannelsAdmin } from '@/features/sales-channels/hooks/useSalesChannels';
import type { SalesChannel } from '@/features/sales-channels/types/salesChannels';

type DialogMode = 'create' | 'edit' | 'delete' | null;

export function SalesChannelsPage() {
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedChannel, setSelectedChannel] = useState<SalesChannel>();
  const [successMessage, setSuccessMessage] = useState('');
  const channelsQuery = useSalesChannelsAdmin();

  function openCreate() {
    setSelectedChannel(undefined);
    setSuccessMessage('');
    setDialogMode('create');
  }

  function openEdit(channel: SalesChannel) {
    setSelectedChannel(channel);
    setSuccessMessage('');
    setDialogMode('edit');
  }

  function openDelete(channel: SalesChannel) {
    setSelectedChannel(channel);
    setSuccessMessage('');
    setDialogMode('delete');
  }

  function closeForm() {
    setDialogMode(null);
    setSelectedChannel(undefined);
  }

  function finishForm() {
    setSuccessMessage(dialogMode === 'edit' ? 'Canal atualizado com sucesso.' : 'Canal criado com sucesso.');
    closeForm();
  }

  function finishDelete() {
    setSuccessMessage('Canal excluído com sucesso.');
    closeForm();
  }

  return (
    <section className="mx-auto w-full max-w-[1440px]">
      <header className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-[26px] leading-tight font-bold">Canais de venda</h1>
          <p className="text-sm text-[var(--text-muted)]">Onde você vende</p>
        </div>
        <button className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 text-sm font-semibold text-white" onClick={openCreate} type="button">+ Novo canal</button>
      </header>

      {successMessage && <p className="mb-4 rounded-xl bg-[var(--tint)] p-3 text-sm text-[var(--primary-dark)]" role="status">{successMessage}</p>}
      {channelsQuery.isPending && (
        <div aria-label="Carregando canais" className="rounded-[22px] border border-[var(--border)] bg-white p-8 text-sm text-[var(--text-muted)]" role="status">Carregando canais…</div>
      )}
      {channelsQuery.isError && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-[22px] bg-[var(--danger-bg)] p-5 text-sm text-[#8a2a2a] sm:flex-row sm:items-center" role="alert">
          <span>Não foi possível carregar os canais de venda.</span>
          <button className="min-h-11 rounded-xl border border-[#ddd3e2] bg-white px-4 font-semibold text-[var(--primary-dark)]" onClick={() => void channelsQuery.refetch()} type="button">Tentar novamente</button>
        </div>
      )}
      {channelsQuery.isSuccess && channelsQuery.data.length === 0 && (
        <div className="rounded-[22px] border border-[var(--border)] bg-white p-8 text-center" role="status">
          <p className="mb-4 text-sm text-[var(--text-muted)]">Nenhum canal cadastrado.</p>
          <button className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 text-sm font-semibold text-white" onClick={openCreate} type="button">Cadastrar primeiro canal</button>
        </div>
      )}
      {channelsQuery.isSuccess && channelsQuery.data.length > 0 && (
        <SalesChannelTable channels={channelsQuery.data} onEdit={openEdit} onDelete={openDelete} />
      )}
      {(dialogMode === 'create' || dialogMode === 'edit') && (
        <SalesChannelFormDialog
          key={selectedChannel?.id ?? 'new'}
          channel={dialogMode === 'edit' ? selectedChannel : undefined}
          onClose={closeForm}
          onSaved={finishForm}
        />
      )}
      {dialogMode === 'delete' && selectedChannel && (
        <DeleteSalesChannelDialog channel={selectedChannel} onClose={closeForm} onDeleted={finishDelete} />
      )}
    </section>
  );
}
