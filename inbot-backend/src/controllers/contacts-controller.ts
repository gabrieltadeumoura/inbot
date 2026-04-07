import { FastifyReply, FastifyRequest } from 'fastify'
import { z } from 'zod'
import { ContactService } from '../services/contact-service'
import {
  contactParamsSchema,
  createContactSchema,
  updateContactSchema,
} from '../validators/contact'

type ContactParams = z.infer<typeof contactParamsSchema>
type CreateContactBody = z.infer<typeof createContactSchema>
type UpdateContactBody = z.infer<typeof updateContactSchema>

const contactService = new ContactService()

export class ContactsController {
  async index(request: FastifyRequest, reply: FastifyReply) {
    const user = request.user

    if (!user) {
      return reply.status(401).send({ error: 'Usuário não autenticado' })
    }

    const contacts = await contactService.list(user.id)

    return reply.send({
      data: contacts,
    })
  }

  async show(request: FastifyRequest, reply: FastifyReply) {
    const user = request.user

    if (!user) {
      return reply.status(401).send({ error: 'Usuário não autenticado' })
    }

    try {
      const { id } = request.params as ContactParams
      const contact = await contactService.find(user.id, Number(id))

      return reply.send({
        data: contact,
      })
    } catch (error) {
      return reply.status(404).send({
        error: error instanceof Error ? error.message : 'Contato não encontrado',
      })
    }
  }

  async store(request: FastifyRequest, reply: FastifyReply) {
    const user = request.user

    if (!user) {
      return reply.status(401).send({ error: 'Usuário não autenticado' })
    }

    try {
      const body = request.body as CreateContactBody
      const contact = await contactService.create(user.id, body)

      return reply.status(201).send({
        data: contact,
      })
    } catch (error) {
      request.log.error({ err: error, userId: user.id }, 'Erro ao criar contato')

      return reply.status(400).send({
        error: error instanceof Error ? error.message : 'Erro ao criar contato',
      })
    }
  }

  async update(request: FastifyRequest, reply: FastifyReply) {
    const user = request.user

    if (!user) {
      return reply.status(401).send({ error: 'Usuário não autenticado' })
    }

    try {
      const { id } = request.params as ContactParams
      const body = request.body as UpdateContactBody
      const contact = await contactService.update(user.id, Number(id), body)

      return reply.send({
        data: contact,
      })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro ao atualizar contato'
      const statusCode = errorMessage === 'Contato não encontrado' ? 404 : 400

      return reply.status(statusCode).send({
        error: errorMessage,
      })
    }
  }

  async destroy(request: FastifyRequest, reply: FastifyReply) {
    const user = request.user

    if (!user) {
      return reply.status(401).send({ error: 'Usuário não autenticado' })
    }

    try {
      const { id } = request.params as ContactParams
      await contactService.delete(user.id, Number(id))

      return reply.status(204).send()
    } catch (error) {
      return reply.status(404).send({
        error: error instanceof Error ? error.message : 'Contato não encontrado',
      })
    }
  }
}
