import { useQuery } from '@tanstack/react-query';
import { getSalesSummary } from '@/features/overview/api/salesSummaryApi';
import { isValidDateRange } from '@/features/overview/utils/dateRange';

export const salesSummaryQueryKey = (startDate: string, endDate: string) =>
  ['sales-summary', startDate, endDate] as const;

export function useSalesSummary(startDate: string, endDate: string, enabled = true) {
  return useQuery({
    queryKey: salesSummaryQueryKey(startDate, endDate),
    queryFn: () => getSalesSummary(startDate, endDate),
    enabled: enabled && isValidDateRange(startDate, endDate),
  });
}
