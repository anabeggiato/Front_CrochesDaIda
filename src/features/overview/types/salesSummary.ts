import { z } from 'zod';

const summaryNumber = z.number().finite();

export const salesSummarySchema = z.object({
  startDate: z.iso.date().nullable(),
  endDate: z.iso.date().nullable(),
  saleCount: z.number().int().nonnegative(),
  discountAmount: summaryNumber,
  totalAmount: summaryNumber,
  byChannel: z.array(
    z.object({
      salesChannelId: z.uuid(),
      salesChannelName: z.string(),
      saleCount: z.number().int().nonnegative(),
      discountAmount: summaryNumber,
      totalAmount: summaryNumber,
    }),
  ),
  byDay: z.array(
    z.object({
      date: z.iso.date(),
      saleCount: z.number().int().nonnegative(),
      discountAmount: summaryNumber,
      totalAmount: summaryNumber,
    }),
  ),
});

export type SalesSummary = z.infer<typeof salesSummarySchema>;
