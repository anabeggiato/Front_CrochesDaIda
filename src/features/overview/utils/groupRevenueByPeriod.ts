export type RevenuePeriod = 'day' | 'month';

export type DailyRevenuePoint = {
  date: string;
  totalAmount: number;
};

export type RevenueChartPoint = {
  key: string;
  label: string;
  totalAmount: number;
};

const dayFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
});

const monthFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  month: 'short',
  year: 'numeric',
});

function dateAtNoon(date: string) {
  return new Date(`${date}T12:00:00-03:00`);
}

function getMonthKey(date: string) {
  return `${date.slice(0, 7)}-01`;
}

function listMonths(startDate: string, endDate: string) {
  const months: string[] = [];
  const start = new Date(`${startDate.slice(0, 7)}-01T00:00:00.000Z`);
  const end = new Date(`${endDate.slice(0, 7)}-01T00:00:00.000Z`);

  while (start <= end) {
    months.push(start.toISOString().slice(0, 10));
    start.setUTCMonth(start.getUTCMonth() + 1);
  }

  return months;
}

export function groupRevenueByPeriod(
  data: DailyRevenuePoint[],
  period: RevenuePeriod,
  startDate: string,
  endDate: string,
): RevenueChartPoint[] {
  if (period === 'day') {
    return [...data]
      .sort((first, second) => first.date.localeCompare(second.date))
      .map(({ date, totalAmount }) => ({
        key: date,
        label: dayFormatter.format(dateAtNoon(date)),
        totalAmount,
      }));
  }

  const totalsByMonth = new Map<string, number>();
  for (const { date, totalAmount } of data) {
    const monthKey = getMonthKey(date);
    totalsByMonth.set(monthKey, (totalsByMonth.get(monthKey) ?? 0) + totalAmount);
  }

  return listMonths(startDate, endDate).map((monthKey) => ({
    key: monthKey,
    label: monthFormatter.format(dateAtNoon(monthKey)),
    totalAmount: totalsByMonth.get(monthKey) ?? 0,
  }));
}
