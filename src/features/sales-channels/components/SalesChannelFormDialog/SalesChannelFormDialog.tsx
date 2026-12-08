import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Modal } from '@/components/common/Modal';
import { useCreateSalesChannel, useUpdateSalesChannel } from '@/features/sales-channels/hooks/useSalesChannels';
import type { SalesChannel, SalesChannelPayload } from '@/features/sales-channels/types/salesChannels';
import { salesChannelPayloadSchema } from '@/features/sales-channels/types/salesChannels';

type Props = { channel?: SalesChannel; onClose: () => void; onSaved: () => void };

export function SalesChannelFormDialog({ channel, onClose, onSaved }: Props) {
  const createMutation = useCreateSalesChannel();
  const updateMutation = useUpdateSalesChannel();
  const [errorMessage, setErrorMessage] = useState('');
  const form = useForm<SalesChannelPayload>({
    resolver: zodResolver(salesChannelPayloadSchema),
    defaultValues: {
      name: channel?.name ?? '',
      description: channel?.description ?? '',
      isActive: channel?.isActive ?? true,
    },
  });
  const isPending = createMutation.isPending || updateMutation.isPending;

  async function submit(values: SalesChannelPayload) {
    setErrorMessage('');
    try {
      if (channel) await updateMutation.mutateAsync({ id: channel.id, payload: values });
      else await createMutation.mutateAsync(values);
      onSaved();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Não foi possível salvar o canal.');
    }
  }

  return (
    <Modal onClose={onClose} title={channel ? 'Editar canal' : 'Novo canal'} subtitle={channel ? 'Atualização' : 'Cadastro'}>
      {errorMessage && <p className="mb-4 rounded-xl bg-[var(--danger-bg)] p-3 text-sm text-[#8a2a2a]" role="alert">{errorMessage}</p>}
      <form className="space-y-4" noValidate onSubmit={form.handleSubmit(submit)}>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]" htmlFor="sales-channel-name">Nome</label>
          <input className="form-control" id="sales-channel-name" {...form.register('name')} />
          {form.formState.errors.name?.message && <small className="mt-1 block text-xs text-[#8a2a2a]" role="alert">{form.formState.errors.name.message}</small>}
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)]" htmlFor="sales-channel-description">Descrição</label>
          <textarea className="form-control min-h-20 resize-y" id="sales-channel-description" {...form.register('description')} />
          <small className="mt-1 block text-xs text-[var(--text-muted)]">Opcional</small>
        </div>
        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
          <span>
            <span className="block text-sm font-semibold">Ativo</span>
            <span className="block text-xs text-[var(--text-muted)]">Só canais ativos aparecem em Nova venda</span>
          </span>
          <span className="relative inline-flex h-[26px] w-11 shrink-0">
            <input aria-label="Ativo" className="peer sr-only" type="checkbox" {...form.register('isActive')} />
            <span className="absolute inset-0 rounded-full bg-[#d8c9dc] transition peer-checked:bg-[var(--primary)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--primary)]" />
            <span className="absolute top-1 left-1 h-[18px] w-[18px] rounded-full bg-white transition peer-checked:translate-x-[18px]" />
          </span>
        </label>
        <footer className="flex items-center justify-between gap-3 pt-1">
          <button className="min-h-11 rounded-[14px] border border-[#ddd3e2] bg-white px-5 text-sm font-semibold text-[var(--primary-dark)]" disabled={isPending} onClick={onClose} type="button">Cancelar</button>
          <button className="min-h-11 rounded-[14px] bg-[var(--primary)] px-5 text-sm font-semibold text-white disabled:opacity-60" disabled={isPending} type="submit">{isPending ? 'Salvando…' : 'Salvar'}</button>
        </footer>
      </form>
    </Modal>
  );
}
