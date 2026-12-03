import { z } from 'zod';

export const createDatasetSchema = z.object({
  name: z.string().trim().min(2, 'Nome do dataset é obrigatório').max(140),
  description: z.string().trim().max(500).optional().default(''),
  category: z.string().trim().min(2, 'Categoria é obrigatória').max(60),
  sourceType: z.enum(['manual', 'api', 'csv_import', 'warehouse']).optional().default('manual'),
});

export const updateDatasetSchema = createDatasetSchema.partial();
