import { z } from 'zod'

export const signupSchema = z
  .object({
    fullName: z.string().nullable().optional(),
    email: z.email({ error: 'Email inválido' }),
    password: z.string().min(6, 'Senha deve conter 6 caracteres no mínimo'),
    passwordConfirmation: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: 'As senhas não coincidem',
    path: ['passwordConfirmation'],
  })

export const loginSchema = z.object({
  email: z.email({ error: 'Email inválido' }),
  password: z.string().min(1, 'Senha é obrigatória'),
})
