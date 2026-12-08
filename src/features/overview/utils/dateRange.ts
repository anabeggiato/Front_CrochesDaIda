const SAO_PAULO_TIME_ZONE = 'America/Sao_Paulo';

function datePartsInSaoPaulo(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: SAO_PAULO_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const part = (type: 'year' | 'month' | 'day') => parts.find((item) => item.type === type)?.value;
  return { year: part('year')!, month: part('month')!, day: part('day')! };
}

export function toSaoPauloDate(date: Date): string {
  const { year, month, day } = datePartsInSaoPaulo(date);
  return `${year}-${month}-${day}`;
}

export function getInitialDateRange(now = new Date()) {
  const endDate = toSaoPauloDate(now);
  return { startDate: `${endDate.slice(0, 7)}-01`, endDate };
}

export function isValidDateRange(startDate: string, endDate: string): boolean {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(startDate) &&
    /^\d{4}-\d{2}-\d{2}$/.test(endDate) &&
    startDate <= endDate
  );
}
