import { z } from 'zod'

export const saleSchema = z.object({
  product_id: z.string().uuid('Selecione um produto válido'),
  quantity: z
    .number({ error: 'Quantidade deve ser um número' })
    .int('Quantidade deve ser inteira')
    .positive('Quantidade deve ser maior que zero'),
  unit_price: z
    .number({ error: 'Preço deve ser um número' })
    .positive('Preço deve ser maior que zero')
    .multipleOf(0.01),
  customer_name: z.string().max(100).nullable().optional(),
  customer_phone: z
    .string()
    .regex(/^\+?[\d\s\-()]{8,20}$/, 'Telefone inválido')
    .nullable()
    .optional()
    .or(z.literal('')),
  notes: z.string().max(500).nullable().optional(),
  sold_at: z.string().datetime().optional(),
})

export type SaleFormValues = z.infer<typeof saleSchema>

export const categorySchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(50),
})

export type CategoryFormValues = z.infer<typeof categorySchema>
