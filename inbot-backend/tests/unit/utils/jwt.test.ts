import { generateToken, verifyToken } from '../../../src/utils/jwt'

describe('JWT Utils', () => {
  const mockPayload = {
    userId: 1,
    email: 'test@example.com',
  }

  describe('generateToken()', () => {
    it('should generate valid JWT token', () => {
      const token = generateToken(mockPayload)

      expect(token).toBeDefined()
      expect(typeof token).toBe('string')
      expect(token.split('.')).toHaveLength(3)
    })

    it('should generate token with correct payload', () => {
      const token = generateToken(mockPayload)
      const decoded = verifyToken(token)

      expect(decoded.userId).toBe(mockPayload.userId)
      expect(decoded.email).toBe(mockPayload.email)
    })

    it('should generate token with custom expiration', () => {
      const token = generateToken(mockPayload, { expiresIn: '1h' })

      expect(token).toBeDefined()
      const decoded = verifyToken(token)
      expect(decoded.userId).toBe(mockPayload.userId)
    })
  })

  describe('verifyToken()', () => {
    it('should verify valid token', () => {
      const token = generateToken(mockPayload)
      const decoded = verifyToken(token)

      expect(decoded).toBeDefined()
      expect(decoded.userId).toBe(mockPayload.userId)
      expect(decoded.email).toBe(mockPayload.email)
    })

    it('should throw error for invalid token', () => {
      const invalidToken = 'invalid.token.here'

      expect(() => verifyToken(invalidToken)).toThrow('Token inválido ou expirado')
    })

    it('should throw error for malformed token', () => {
      const malformedToken = 'not-a-jwt'

      expect(() => verifyToken(malformedToken)).toThrow('Token inválido ou expirado')
    })

    it('should throw error for empty token', () => {
      expect(() => verifyToken('')).toThrow('Token inválido ou expirado')
    })
  })
})
