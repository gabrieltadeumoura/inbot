import { authRoutes } from './routes/auth'
import { contactsRoutes } from './routes/contacts'
import { cepRoutes } from './routes/cep'
import { FastifyTypedInstance } from './types/instance'

export async function routes(app: FastifyTypedInstance) {
  app.register(authRoutes, { prefix: '/api/v1/auth' })
  app.register(contactsRoutes, { prefix: '/api/v1/contacts' })
  app.register(cepRoutes, { prefix: '/api/v1/cep' })
}
