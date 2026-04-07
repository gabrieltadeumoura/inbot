import z from 'zod'

export const userResponseSchema = z.object({
  id: z.number(),
  email: z.email(),
  fullName: z.string().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
})

export const authResponseSchema = z.object({
  data: z.object({
    user: userResponseSchema,
    token: z.string().optional(),
  }),
})

export const errorResponseSchema = z.object({
  error: z.string(),
})

export const logoutResponseSchema = z.void()
