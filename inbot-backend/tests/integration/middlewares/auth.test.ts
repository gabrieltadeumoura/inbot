import { authMiddleware } from '../../../src/middlewares/auth'
import { createTestUser, generateTestToken, resetDatabase, prisma } from '../../helpers/db'
import { User } from '@prisma/client'
import { FastifyRequest, FastifyReply } from 'fastify'
import { hashToken } from '../../../src/utils/token-hash'

describe('Auth Middleware Integration Tests', () => {
  let testUser: User
  let validToken: string

  beforeEach(async () => {
    await resetDatabase()
    testUser = await createTestUser({
      email: 'test@example.com',
      fullName: 'Test User',
    })
    validToken = await generateTestToken(testUser.id, testUser.email)
  })

  const createMockRequest = (options: {
    cookie?: string
    authorization?: string
  }): Partial<FastifyRequest> => ({
    cookies: options.cookie ? { auth_token: options.cookie } : {},
    headers: options.authorization ? { authorization: options.authorization } : {},
    ip: '127.0.0.1',
    url: '/test',
    log: {
      warn: jest.fn(),
      error: jest.fn(),
    } as any,
  })

  const createMockReply = (): Partial<FastifyReply> => {
    const reply: any = {
      status: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
    }
    return reply
  }

  describe('Authentication via Cookie', () => {
    it('should authenticate user with valid cookie token', async () => {
      const request = createMockRequest({ cookie: validToken })
      const reply = createMockReply()

      await authMiddleware(request as FastifyRequest, reply as FastifyReply)

      expect(request.user).toBeDefined()
      expect(request.user?.id).toBe(testUser.id)
      expect(request.user?.email).toBe(testUser.email)
      expect(reply.status).not.toHaveBeenCalled()
    })
  })

  describe('Authentication via Bearer Token', () => {
    it('should authenticate user with valid Bearer token', async () => {
      const request = createMockRequest({ authorization: `Bearer ${validToken}` })
      const reply = createMockReply()

      await authMiddleware(request as FastifyRequest, reply as FastifyReply)

      expect(request.user).toBeDefined()
      expect(request.user?.id).toBe(testUser.id)
      expect(reply.status).not.toHaveBeenCalled()
    })

    it('should reject invalid Bearer format', async () => {
      const request = createMockRequest({ authorization: `Invalid ${validToken}` })
      const reply = createMockReply()

      await authMiddleware(request as FastifyRequest, reply as FastifyReply)

      expect(reply.status).toHaveBeenCalledWith(401)
      expect(reply.send).toHaveBeenCalledWith({ error: 'Formato de token inválido' })
    })

    it('should reject Bearer without token', async () => {
      const request = createMockRequest({ authorization: 'Bearer ' })
      const reply = createMockReply()

      await authMiddleware(request as FastifyRequest, reply as FastifyReply)

      expect(reply.status).toHaveBeenCalledWith(401)
      expect(reply.send).toHaveBeenCalledWith({ error: 'Formato de token inválido' })
    })
  })

  describe('Token Validation', () => {
    it('should reject missing token', async () => {
      const request = createMockRequest({})
      const reply = createMockReply()

      await authMiddleware(request as FastifyRequest, reply as FastifyReply)

      expect(reply.status).toHaveBeenCalledWith(401)
      expect(reply.send).toHaveBeenCalledWith({
        error: 'Token de autenticação não fornecido',
      })
    })

    it('should reject revoked token', async () => {
      await prisma.accessToken.deleteMany({
        where: { hash: hashToken(validToken) },
      })

      const request = createMockRequest({ cookie: validToken })
      const reply = createMockReply()

      await authMiddleware(request as FastifyRequest, reply as FastifyReply)

      expect(reply.status).toHaveBeenCalledWith(401)
      expect(reply.send).toHaveBeenCalledWith({ error: 'Token inválido ou revogado' })
    })

    it('should reject expired token', async () => {
      await prisma.accessToken.updateMany({
        where: { hash: hashToken(validToken) },
        data: { expiresAt: new Date(Date.now() - 1000) },
      })

      const request = createMockRequest({ cookie: validToken })
      const reply = createMockReply()

      await authMiddleware(request as FastifyRequest, reply as FastifyReply)

      expect(reply.status).toHaveBeenCalledWith(401)
      expect(reply.send).toHaveBeenCalledWith({ error: 'Token expirado' })
    })

    it('should reject token with invalid JWT', async () => {
      const request = createMockRequest({ cookie: 'invalid-jwt-token' })
      const reply = createMockReply()

      await authMiddleware(request as FastifyRequest, reply as FastifyReply)

      expect(reply.status).toHaveBeenCalledWith(401)
      expect(reply.send).toHaveBeenCalledWith({ error: 'Token inválido ou expirado' })
    })
  })

  describe('User Validation', () => {
    it('should reject token for deleted user', async () => {
      await prisma.user.delete({ where: { id: testUser.id } })

      const request = createMockRequest({ cookie: validToken })
      const reply = createMockReply()

      await authMiddleware(request as FastifyRequest, reply as FastifyReply)

      expect(reply.status).toHaveBeenCalledWith(401)
      expect(reply.send).toHaveBeenCalledWith({ error: 'Token inválido ou revogado' })
    })
  })

  describe('lastUsedAt Update (Fire-and-Forget)', () => {
    it('should update lastUsedAt timestamp', async () => {
      const tokenBefore = await prisma.accessToken.findFirst({
        where: { hash: hashToken(validToken) },
      })

      const request = createMockRequest({ cookie: validToken })
      const reply = createMockReply()

      await authMiddleware(request as FastifyRequest, reply as FastifyReply)

      await new Promise((resolve) => setTimeout(resolve, 100))

      const tokenAfter = await prisma.accessToken.findFirst({
        where: { hash: hashToken(validToken) },
      })

      expect(tokenAfter?.lastUsedAt?.getTime()).toBeGreaterThan(
        tokenBefore!.lastUsedAt!.getTime()
      )
    })

    it('should not block authentication if lastUsedAt update fails', async () => {
      const request = createMockRequest({ cookie: validToken })
      const reply = createMockReply()

      const originalUpdate = prisma.accessToken.update
      prisma.accessToken.update = jest.fn().mockRejectedValue(new Error('DB Error'))

      await authMiddleware(request as FastifyRequest, reply as FastifyReply)

      expect(request.user).toBeDefined()
      expect(reply.status).not.toHaveBeenCalled()

      prisma.accessToken.update = originalUpdate
    })
  })

  describe('Request User Attachment', () => {
    it('should attach user object to request', async () => {
      const request = createMockRequest({ cookie: validToken })
      const reply = createMockReply()

      await authMiddleware(request as FastifyRequest, reply as FastifyReply)

      expect(request.user).toEqual(
        expect.objectContaining({
          id: testUser.id,
          email: testUser.email,
          fullName: testUser.fullName,
        })
      )
    })

    it('should include user timestamps in attached object', async () => {
      const request = createMockRequest({ cookie: validToken })
      const reply = createMockReply()

      await authMiddleware(request as FastifyRequest, reply as FastifyReply)

      expect(request.user).toHaveProperty('createdAt')
      expect(request.user).toHaveProperty('updatedAt')
    })
  })
})
