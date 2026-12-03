import { z } from 'zod';

export const createReportSchema = z.object({
  title: z.string().trim().min(2, 'Título é obrigatório').max(160),
  description: z.string().trim().max(500).optional().default(''),
  filters: z.record(z.unknown()).optional().default({}),
});
