import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres').max(120),
  email: z.string().trim().email('E-mail inválido').max(180).toLowerCase(),
  password: z.string().min(8, 'Senha deve ter pelo menos 8 caracteres').max(100),
  role: z.enum(['admin', 'analyst', 'viewer']).default('analyst'),
  avatarColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional().default('#6366F1'),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  role: z.enum(['admin', 'analyst', 'viewer']).optional(),
  status: z.enum(['active', 'inactive']).optional(),
  avatarColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});
