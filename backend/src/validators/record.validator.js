import { z } from 'zod';

const statusEnum = z.enum(['active', 'pending', 'completed', 'archived']);

export const createRecordSchema = z.object({
  datasetId: z.coerce.number().int().positive('Dataset inválido'),
  title: z.string().trim().min(2, 'Título é obrigatório').max(180),
  category: z.string().trim().min(2, 'Categoria é obrigatória').max(60),
  status: statusEnum.optional().default('active'),
  amount: z.coerce.number().min(0, 'Valor deve ser positivo').max(999999999999),
  quantity: z.coerce.number().int().min(0, 'Quantidade deve ser positiva').max(1000000),
  region: z.string().trim().min(2).max(60).optional().default('Global'),
  recordedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data deve estar no formato YYYY-MM-DD')
    .optional(),
  metadata: z.record(z.unknown()).optional().default({}),
});

export const updateRecordSchema = createRecordSchema.partial();

export const listRecordsQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  datasetId: z.coerce.number().int().positive().optional(),
  category: z.string().trim().max(60).optional(),
  status: statusEnum.optional(),
  region: z.string().trim().max(60).optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  sortBy: z.enum(['recorded_at', 'amount', 'quantity', 'title', 'created_at']).optional().default('recorded_at'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
});
