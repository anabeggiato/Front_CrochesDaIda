type DateRangeFilterProps = {
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
};

const inputClassName =
  'min-h-11 w-full rounded-xl border border-[#ddd3e2] bg-white px-3 text-sm text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]';

export function DateRangeFilter({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}: DateRangeFilterProps) {
  return (
    <fieldset className="grid grid-cols-2 gap-3" aria-label="Período do resumo">
      <legend className="sr-only">Período do resumo</legend>
      <label className="sr-only" htmlFor="overview-start-date">
        Data inicial
      </label>
      <input
        aria-label="Data inicial"
        className={inputClassName}
        id="overview-start-date"
        max={endDate}
        onChange={(event) => onStartDateChange(event.target.value)}
        type="date"
        value={startDate}
      />
      <label className="sr-only" htmlFor="overview-end-date">
        Data final
      </label>
      <input
        aria-label="Data final"
        className={inputClassName}
        id="overview-end-date"
        min={startDate}
        onChange={(event) => onEndDateChange(event.target.value)}
        type="date"
        value={endDate}
      />
    </fieldset>
  );
}
