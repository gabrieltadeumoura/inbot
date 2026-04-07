import { z } from 'zod'
import { isValidCpf } from '../helpers/cpf-validator'

const cpfValidation = z.string().refine((val) => isValidCpf(val), { message: 'CPF inválido' })

const cepValidation = z
  .string()
  .regex(/^\d{5}-?\d{3}$/, 'CEP deve estar no formato 12345-678 ou 12345678')

export const contactSchema = z.object({
  id: z.number(),
  userId: z.number(),
  name: z.string(),
  email: z.email(),
  cpf: z.string().nullable(),
  phone: z.string(),
  cep: z.string(),
  street: z.string(),
  number: z.string(),
  complement: z.string().nullable(),
  neighborhood: z.string(),
  city: z.string(),
  state: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export const createContactSchema = z.object({
  name: z.string().trim().min(2, 'Nome deve ter no mínimo 2 caracteres').max(255),
  email: z.email({ error: 'Email inválido' }).trim().max(255),
  cpf: cpfValidation.nullable().optional(),
  phone: z.string().trim().min(8, 'Telefone muito curto').max(20, 'Telefone muito longo'),
  cep: cepValidation,
  street: z.string().trim().max(255),
  number: z.string().trim().max(20),
  complement: z.string().trim().max(255).nullable().optional(),
  neighborhood: z.string().trim().max(255),
  city: z.string().trim().max(255),
  state: z.string().trim().length(2, 'Estado deve ter 2 caracteres'),
})

export const updateContactSchema = z.object({
  name: z.string().trim().min(2).max(255).optional(),
  email: z.email().trim().max(255).optional(),
  cpf: cpfValidation.nullable().optional(),
  phone: z.string().trim().min(8).max(20).optional(),
  cep: cepValidation.optional(),
  street: z.string().trim().max(255).optional(),
  number: z.string().trim().max(20).optional(),
  complement: z.string().trim().max(255).nullable().optional(),
  neighborhood: z.string().trim().max(255).optional(),
  city: z.string().trim().max(255).optional(),
  state: z.string().trim().length(2).optional(),
})

export const contactParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, 'ID deve ser um número'),
})

export const contactListResponseSchema = z.object({
  data: z.array(contactSchema),
})

export const contactResponseSchema = z.object({
  data: contactSchema,
})
