import { FastifyReply, FastifyRequest } from 'fastify'
import { hash, verify } from '../utils/hash'
import { generateToken } from '../utils/jwt'
import { hashToken } from '../utils/token-hash'
import { signupSchema, loginSchema } from '../validators/user'
import { prisma } from '../lib/prisma'
import { COOKIE_NAME, cookieOptions } from '../config/cookies'

export class AuthController {
  async signup(request: FastifyRequest, reply: FastifyReply) {
    const body = signupSchema.parse(request.body)

    const existingUser = await prisma.user.findUnique({
      where: { email: body.email },
    })

    if (existingUser) {
      request.log.warn({
        event: 'auth.signup.duplicate',
        email: body.email,
        ip: request.ip,
        userAgent: request.headers['user-agent'],
      })
      return reply.status(400).send({
        error: 'Email já cadastrado',
      })
    }

    const hashedPassword = await hash(body.password)

    const user = await prisma.user.create({
      data: {
        email: body.email,
        fullName: body.fullName || null,
        password: hashedPassword,
      },
    })

    const token = generateToken({
      userId: user.id,
      email: user.email,
    })

    await prisma.accessToken.create({
      data: {
        tokenableId: user.id,
        hash: hashToken(token),
        type: 'auth_token',
        abilities: '*',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        lastUsedAt: new Date(),
      },
    })

    request.log.info({
      event: 'auth.signup.success',
      userId: user.id,
      email: user.email,
      ip: request.ip,
      userAgent: request.headers['user-agent'],
    })

    reply.setCookie(COOKIE_NAME, token, cookieOptions)

    return reply.status(201).send({
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        token,
      },
    })
  }

  async login(request: FastifyRequest, reply: FastifyReply) {
    const body = loginSchema.parse(request.body)

    const user = await prisma.user.findUnique({
      where: { email: body.email },
    })

    if (!user) {
      request.log.warn({
        event: 'auth.login.failed',
        reason: 'user_not_found',
        email: body.email,
        ip: request.ip,
        userAgent: request.headers['user-agent'],
      })
      return reply.status(401).send({
        error: 'Credenciais inválidas',
      })
    }

    const isValidPassword = await verify(body.password, user.password)

    if (!isValidPassword) {
      request.log.warn({
        event: 'auth.login.failed',
        reason: 'invalid_password',
        userId: user.id,
        email: body.email,
        ip: request.ip,
        userAgent: request.headers['user-agent'],
      })
      return reply.status(401).send({
        error: 'Credenciais inválidas',
      })
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
    })

    await prisma.accessToken.create({
      data: {
        tokenableId: user.id,
        hash: hashToken(token),
        type: 'auth_token',
        abilities: '*',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        lastUsedAt: new Date(),
      },
    })

    request.log.info({
      event: 'auth.login.success',
      userId: user.id,
      email: user.email,
      ip: request.ip,
      userAgent: request.headers['user-agent'],
    })

    reply.setCookie(COOKIE_NAME, token, cookieOptions)

    return reply.send({
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        token,
      },
    })
  }

  async logout(request: FastifyRequest, reply: FastifyReply) {
    const token = request.cookies[COOKIE_NAME] || request.headers.authorization?.split(' ')[1]

    if (token) {
      await prisma.accessToken.deleteMany({
        where: { hash: hashToken(token) },
      })

      request.log.info({
        event: 'auth.logout',
        userId: request.user?.id,
        email: request.user?.email,
        ip: request.ip,
        userAgent: request.headers['user-agent'],
      })
    }

    reply.clearCookie(COOKIE_NAME, { path: '/' })

    return reply.status(204).send()
  }
}
