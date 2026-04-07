import fastify from 'fastify'
import fastifyCors from '@fastify/cors'
import fastifyCookie from '@fastify/cookie'
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod'
import { routes } from '../../src/routes'
import { config } from '../../src/config/env'

/**
 * Creates a Fastify application instance configured for testing.
 * This mirrors the production setup but with logger disabled.
 *
 * @returns Configured Fastify instance ready for testing
 */
export async function createTestApp() {
  const app = fastify({
    logger: false, // Disable logger in tests for cleaner output
  })

  app.setValidatorCompiler(validatorCompiler)
  app.setSerializerCompiler(serializerCompiler)

  app.register(fastifyCookie, {
    secret: config.jwt.secret,
  })

  app.register(fastifyCors, {
    origin: config.cors.origin,
    credentials: true,
  })

  app.register(routes)

  await app.ready()

  return app
}
