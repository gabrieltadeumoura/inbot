import 'dotenv/config'
import fastify, { FastifyError } from 'fastify'
import fastifyCors from '@fastify/cors'
import fastifyCookie from '@fastify/cookie'
import fastifyHelmet from '@fastify/helmet'
import fastifySwagger from '@fastify/swagger'
import fastifySwaggerUi from '@fastify/swagger-ui'
import {
  serializerCompiler,
  validatorCompiler,
  jsonSchemaTransform,
} from 'fastify-type-provider-zod'
import { routes } from './routes'
import { ZodError } from 'zod'
import { config } from './config/env'

const app = fastify({
  logger: {
    level: 'info',
  },
  trustProxy: true,
  connectionTimeout: 30000,
  keepAliveTimeout: 5000,
  requestTimeout: 30000,
})

app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)

app.register(fastifyCookie, {
  secret: config.jwt.secret,
  parseOptions: {},
})

app.register(fastifyHelmet, {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
})

app.register(fastifyCors, {
  origin: (origin, callback) => {
    const allowedOrigins = config.cors.origin.split(',').map((o) => o.trim())

    if (!origin) {
      callback(null, true)
      return
    }

    if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'), false)
    }
  },
  credentials: true,
  maxAge: 86400,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
})

app.register(fastifySwagger, {
  openapi: {
    info: {
      title: 'Inbot API',
      description: 'API de gerenciamento de contatos com autenticação',
      version: '1.0.0',
    },
  },
  transform: jsonSchemaTransform,
})

app.register(fastifySwaggerUi, {
  routePrefix: '/docs',
})

app.setErrorHandler((error: FastifyError, request, reply) => {
  if (error instanceof ZodError) {
    return reply.status(400).send({
      error: 'Validation error',
      issues: error.issues,
    })
  }

  app.log.error({
    err: error,
    url: request.url,
    method: request.method,
    ip: request.ip,
    stack: error.stack,
  })

  return reply.status(error.statusCode || 500).send({
    error: error.statusCode === 500 ? 'Internal server error' : error.message,
  })
})

if (config.node.env === 'production') {
  app.addHook('onRequest', async (request, reply) => {
    const proto = request.headers['x-forwarded-proto']
    if (proto !== 'https') {
      await reply.status(403).send({
        error: 'HTTPS obrigatório',
      })
    }
  })
}

app.register(routes)

app.listen({ port: config.server.port, host: config.server.host }).then(() => {
  app.log.info(`HTTP server running on http://${config.server.host}:${config.server.port}`)
  app.log.info(`Documentation available at http://${config.server.host}:${config.server.port}/docs`)
})
