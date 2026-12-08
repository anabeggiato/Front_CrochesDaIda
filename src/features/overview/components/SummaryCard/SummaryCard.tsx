type SummaryCardProps = { label: string; value: string };

export function SummaryCard({ label, value }: SummaryCardProps) {
  return (
    <section className="rounded-[22px] border border-[var(--border)] bg-white px-[22px] py-5">
      <h2 className="text-sm text-[var(--text-muted)]">{label}</h2>
      <p className="mt-1 text-[28px] leading-tight font-bold text-[var(--primary-dark)]">{value}</p>
    </section>
  );
}
