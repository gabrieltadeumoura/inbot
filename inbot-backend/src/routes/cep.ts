import { z } from 'zod'
import { CepController } from '../controllers/cep-controller'
import { checkRateLimit, rateLimitConfigs, setRateLimitHeaders } from '../middlewares/rate-limit'
import { FastifyTypedInstance } from '../types/instance'
import { errorResponseSchema } from '../validators/auth'
import { addressResponseSchema, cepParamsSchema } from '../validators/cep'

const cepController = new CepController()

export async function cepRoutes(app: FastifyTypedInstance) {
  app.get(
    '/:cep',
    {
      schema: {
        description: 'Consultar endereço através do CEP usando a API ViaCEP',
        tags: ['cep'],
        params: cepParamsSchema,
        response: {
          200: addressResponseSchema,
          400: errorResponseSchema,
          429: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const ip = request.ip
      const rateLimitResult = await checkRateLimit(request, rateLimitConfigs.cep(ip))

      setRateLimitHeaders(reply, rateLimitResult)

      if (!rateLimitResult.allowed) {
        return reply.status(429).send({
          error: 'Muitas tentativas. Tente novamente mais tarde.',
        })
      }

      return cepController.show(request, reply)
    }
  )
}
