import { z } from 'zod'

export const loginSchema = z.object({
  email: z.email({ error: 'Email inválido' }),
  password: z.string().min(1, 'Senha é obrigatória'),
})

export const signupSchema = z
  .object({
    fullName: z.string().optional(),
    email: z.email({ error: 'Email inválido' }),
    password: z.string().min(6, 'Senha deve conter no mínimo 6 caracteres'),
    passwordConfirmation: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: 'As senhas não coincidem',
    path: ['passwordConfirmation'],
  })

export type LoginFormValues = z.infer<typeof loginSchema>
export type SignupFormValues = z.infer<typeof signupSchema>
