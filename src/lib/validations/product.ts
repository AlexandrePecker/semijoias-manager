import { z } from 'zod'

export const productSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100),
  description: z.string().max(500).nullable().optional(),
  price: z
    .number({ error: 'Preço deve ser um número' })
    .positive('Preço deve ser maior que zero')
    .multipleOf(0.01),
  category_id: z.string().uuid().nullable().optional(),
  stock: z
    .number({ error: 'Estoque deve ser um número' })
    .int('Estoque deve ser inteiro')
    .min(0, 'Estoque não pode ser negativo'),
  active: z.boolean(),
})

export type ProductFormValues = z.infer<typeof productSchema>
