import { FastifyReply, FastifyRequest } from 'fastify'
import { fetchAddress } from '../contracts/via-cep'

export class CepController {
  async show(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { cep } = request.params as { cep: string }
      const address = await fetchAddress(cep)

      return reply.send({
        data: address,
      })
    } catch (error) {
      return reply.status(400).send({
        error: error instanceof Error ? error.message : 'Erro ao consultar CEP',
      })
    }
  }
}
