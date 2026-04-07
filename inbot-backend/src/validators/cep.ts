import z from 'zod'

export const cepParamsSchema = z.object({
  cep: z.string().regex(/^\d{5}-?\d{3}$/, 'CEP deve estar no formato 12345-678 ou 12345678'),
})

export const addressResponseSchema = z.object({
  data: z.object({
    cep: z.string(),
    street: z.string(),
    neighborhood: z.string(),
    city: z.string(),
    state: z.string(),
  }),
})
