import { z } from 'zod'

const cpfValidation = z.string().refine(
  (cpf) => {
    const cleanCpf = cpf.replace(/\D/g, '')

    if (cleanCpf.length !== 11) return false
    if (/^(\d)\1+$/.test(cleanCpf)) return false

    let sum = 0
    for (let i = 0; i < 9; i++) {
      sum += Number.parseInt(cleanCpf.charAt(i)) * (10 - i)
    }
    let remainder = (sum * 10) % 11
    if (remainder === 10 || remainder === 11) remainder = 0
    if (remainder !== Number.parseInt(cleanCpf.charAt(9))) return false

    sum = 0
    for (let i = 0; i < 10; i++) {
      sum += Number.parseInt(cleanCpf.charAt(i)) * (11 - i)
    }
    remainder = (sum * 10) % 11
    if (remainder === 10 || remainder === 11) remainder = 0
    if (remainder !== Number.parseInt(cleanCpf.charAt(10))) return false

    return true
  },
  { message: 'CPF inválido' },
)

const cepValidation = z
  .string()
  .regex(/^\d{5}-?\d{3}$/, 'CEP deve estar no formato 12345-678 ou 12345678')

export const createContactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nome deve ter no mínimo 2 caracteres')
    .max(255),
  email: z.email({ error: 'Email inválido' }).trim().max(255),
  cpf: z
    .string()
    .trim()
    .refine((val) => val.length === 0 || cpfValidation.safeParse(val).success, {
      message: 'CPF inválido',
    }),
  phone: z
    .string()
    .trim()
    .min(8, 'Telefone muito curto')
    .max(20, 'Telefone muito longo'),
  cep: cepValidation,
  street: z.string().trim().max(255),
  number: z.string().trim().max(20),
  complement: z.string().trim().max(255).optional(),
  neighborhood: z.string().trim().max(255),
  city: z.string().trim().max(255),
  state: z.string().trim().length(2, 'Estado deve ter 2 caracteres (UF)'),
})

export type CreateContactFormValues = z.infer<typeof createContactSchema>
