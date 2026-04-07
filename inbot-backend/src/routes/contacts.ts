import { z } from 'zod'
import { ContactsController } from '../controllers/contacts-controller'
import { authMiddleware } from '../middlewares/auth'
import { FastifyTypedInstance } from '../types/instance'
import {
  contactListResponseSchema,
  contactParamsSchema,
  contactResponseSchema,
  createContactSchema,
  updateContactSchema,
} from '../validators/contact'
import { errorResponseSchema } from '../validators/auth'

const contactsController = new ContactsController()

export async function contactsRoutes(app: FastifyTypedInstance) {
  app.addHook('preHandler', authMiddleware)

  app.get(
    '/',
    {
      schema: {
        description: 'Listar todos os contatos do usuário autenticado',
        tags: ['contacts'],
        response: {
          200: contactListResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      return contactsController.index(request, reply)
    }
  )

  app.get(
    '/:id',
    {
      schema: {
        description: 'Obter detalhes de um contato específico',
        tags: ['contacts'],
        params: contactParamsSchema,
        response: {
          200: contactResponseSchema,
          401: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      return contactsController.show(request, reply)
    }
  )

  app.post(
    '/',
    {
      schema: {
        description: 'Criar um novo contato',
        tags: ['contacts'],
        body: createContactSchema,
        response: {
          201: contactResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      return contactsController.store(request, reply)
    }
  )

  app.put(
    '/:id',
    {
      schema: {
        description: 'Atualizar um contato existente',
        tags: ['contacts'],
        params: contactParamsSchema,
        body: updateContactSchema,
        response: {
          200: contactResponseSchema,
          400: errorResponseSchema,
          401: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      return contactsController.update(request, reply)
    }
  )

  app.delete(
    '/:id',
    {
      schema: {
        description: 'Excluir um contato',
        tags: ['contacts'],
        params: contactParamsSchema,
        response: {
          204: z.void(),
          401: errorResponseSchema,
          404: errorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      return contactsController.destroy(request, reply)
    }
  )
}
