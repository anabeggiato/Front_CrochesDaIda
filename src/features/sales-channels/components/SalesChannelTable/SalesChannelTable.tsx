import type { SalesChannel } from '@/features/sales-channels/types/salesChannels';

type Props = {
  channels: SalesChannel[];
  onEdit: (channel: SalesChannel) => void;
  onDelete: (channel: SalesChannel) => void;
};

export function SalesChannelTable({ channels, onEdit, onDelete }: Props) {
  return (
    <div className="overflow-x-auto rounded-[22px] border border-[var(--border)] bg-white p-4 sm:p-5">
      <table className="w-full min-w-[680px] border-collapse text-left text-sm">
        <thead className="text-xs font-semibold text-[var(--text-muted)]">
          <tr>
            {['Nome', 'Descrição', 'Situação', 'Ações'].map((heading) => (
              <th className="border-b border-[var(--border)] px-3 py-3" key={heading} scope="col">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {channels.map((channel) => (
            <tr className="border-b border-[var(--border)] last:border-0" key={channel.id}>
              <th className="px-3 py-5 text-left font-semibold text-[var(--text)]" scope="row">{channel.name}</th>
              <td className="px-3 py-5">{channel.description || 'Sem descrição'}</td>
              <td className="px-3 py-5">
                <span className={`inline-flex min-h-6 items-center rounded-full px-3 py-1 text-xs font-semibold ${channel.isActive ? 'bg-[var(--tint)] text-[var(--primary-dark)]' : 'bg-[#eeeeee] text-[#555]'}`}>
                  {channel.isActive ? 'Ativo' : 'Inativo'}
                </span>
              </td>
              <td className="px-2 py-3">
                <div className="flex items-center gap-1 whitespace-nowrap">
                  <button className="min-h-11 px-2 font-semibold text-[var(--primary)]" onClick={() => onEdit(channel)} type="button">Editar</button>
                  <button className="min-h-11 px-2 font-semibold text-[var(--primary)]" onClick={() => onDelete(channel)} type="button">Excluir</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
