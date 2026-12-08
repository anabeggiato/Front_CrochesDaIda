import { apiFetch } from '@/api/client';
import { salesSummarySchema } from '@/features/overview/types/salesSummary';

export async function getSalesSummary(startDate: string, endDate: string) {
  const query = new URLSearchParams({ startDate, endDate });
  const response = await apiFetch<unknown>(`/api/sales/summary?${query.toString()}`);
  return salesSummarySchema.parse(response);
}
