import { z } from 'zod'
import { AuthController } from '../controllers/auth-controller'
import { authMiddleware } from '../middlewares/auth'
import { checkRateLimit, rateLimitConfigs, setRateLimitHeaders } from '../middlewares/rate-limit'
import { FastifyTypedInstance } from '../types/instance'
import { loginSchema, signupSchema } from '../validators/user'
import { authResponseSchema, errorResponseSchema, logoutResponseSchema } from '../validators/auth'

const authController = new AuthController()

export async function authRoutes(app: FastifyTypedInstance) {
  app.post(
    '/signup',
    {
      schema: {
        description: 'Criar uma nova conta de usuário',
        tags: ['auth'],
        body: signupSchema,
        response: {
          201: authResponseSchema,
          400: errorResponseSchema,
          429: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const ip = request.ip
      const rateLimitResult = await checkRateLimit(request, rateLimitConfigs.signup(ip))

      setRateLimitHeaders(reply, rateLimitResult)

      if (!rateLimitResult.allowed) {
        return reply.status(429).send({
          error: 'Muitas tentativas. Tente novamente mais tarde.',
        })
      }

      return authController.signup(request, reply)
    }
  )

  app.post(
    '/login',
    {
      schema: {
        description: 'Autenticar usuário e obter token de acesso',
        tags: ['auth'],
        body: loginSchema,
        response: {
          200: authResponseSchema,
          401: errorResponseSchema,
          429: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const ip = request.ip
      const body = request.body as z.infer<typeof loginSchema>
      const rateLimitResult = await checkRateLimit(
        request,
        rateLimitConfigs.login(body.email || '', ip)
      )

      setRateLimitHeaders(reply, rateLimitResult)

      if (!rateLimitResult.allowed) {
        return reply.status(429).send({
          error: 'Muitas tentativas. Tente novamente mais tarde.',
        })
      }

      return authController.login(request, reply)
    }
  )

  app.post(
    '/logout',
    {
      preHandler: authMiddleware,
      schema: {
        description: 'Encerrar sessão do usuário e invalidar token',
        tags: ['auth'],
        response: {
          204: logoutResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      return authController.logout(request, reply)
    }
  )

  app.get(
    '/me',
    {
      preHandler: authMiddleware,
      schema: {
        description: 'Obter os dados do usuário autenticado',
        tags: ['auth'],
        response: {
          200: authResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      if (!request.user) {
        return reply.status(401).send({ error: 'Usuário não autenticado' })
      }

      return reply.send({
        data: {
          user: request.user,
        },
      })
    }
  )
}
