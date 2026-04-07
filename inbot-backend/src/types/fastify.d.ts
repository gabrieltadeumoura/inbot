import 'fastify'

declare module 'fastify' {
  interface FastifyRequest {
    user?: {
      id: number
      email: string
      fullName: string | null
      createdAt: Date
      updatedAt: Date
    }
  }
}
