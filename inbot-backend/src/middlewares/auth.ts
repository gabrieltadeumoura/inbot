import { FastifyReply, FastifyRequest } from 'fastify'
import { verifyToken } from '../utils/jwt'
import { hashToken } from '../utils/token-hash'
import { prisma } from '../lib/prisma'
import { COOKIE_NAME } from '../config/cookies'

export async function authMiddleware(request: FastifyRequest, reply: FastifyReply) {
  try {
    let token = request.cookies[COOKIE_NAME]

    if (!token) {
      const authHeader = request.headers.authorization

      if (!authHeader) {
        request.log.warn({
          event: 'auth.token.missing',
          ip: request.ip,
          url: request.url,
        })
        return reply.status(401).send({
          error: 'Token de autenticação não fornecido',
        })
      }

      const [bearer, headerToken] = authHeader.split(' ')

      if (bearer !== 'Bearer' || !headerToken) {
        request.log.warn({
          event: 'auth.token.invalid_format',
          ip: request.ip,
          url: request.url,
        })
        return reply.status(401).send({
          error: 'Formato de token inválido',
        })
      }

      token = headerToken
    }

    const payload = verifyToken(token)

    const accessToken = await prisma.accessToken.findFirst({
      where: {
        hash: hashToken(token),
        tokenableId: payload.userId,
      },
    })

    if (!accessToken) {
      request.log.warn({
        event: 'auth.token.revoked',
        userId: payload.userId,
        ip: request.ip,
        url: request.url,
      })
      return reply.status(401).send({
        error: 'Token inválido ou revogado',
      })
    }

    if (accessToken.expiresAt && accessToken.expiresAt < new Date()) {
      request.log.warn({
        event: 'auth.token.expired',
        userId: payload.userId,
        ip: request.ip,
        url: request.url,
      })
      return reply.status(401).send({
        error: 'Token expirado',
      })
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!user) {
      request.log.warn({
        event: 'auth.user.not_found',
        userId: payload.userId,
        ip: request.ip,
        url: request.url,
      })
      return reply.status(401).send({
        error: 'Usuário não encontrado',
      })
    }

    prisma.accessToken
      .update({
        where: { id: accessToken.id },
        data: { lastUsedAt: new Date() },
      })
      .catch((err) => {
        request.log.error({ err }, 'Failed to update token lastUsedAt')
      })

    request.user = user
  } catch (error) {
    request.log.warn({
      event: 'auth.token.invalid',
      error: error instanceof Error ? error.message : 'Unknown error',
      ip: request.ip,
      url: request.url,
    })
    return reply.status(401).send({
      error: error instanceof Error ? error.message : 'Token inválido',
    })
  }
}
