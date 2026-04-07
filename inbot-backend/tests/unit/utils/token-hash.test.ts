import { hashToken, verifyTokenHash } from '../../../src/utils/token-hash'

describe('Token Hash Utils', () => {
  describe('hashToken()', () => {
    it('should generate SHA-256 hash', () => {
      const token = 'test-token-123'
      const hashed = hashToken(token)

      expect(hashed).toBeDefined()
      expect(hashed.length).toBe(64)
      expect(hashed).toMatch(/^[a-f0-9]{64}$/)
    })

    it('should generate consistent hash for same input', () => {
      const token = 'test-token-123'
      const hash1 = hashToken(token)
      const hash2 = hashToken(token)

      expect(hash1).toBe(hash2)
    })

    it('should generate different hashes for different inputs', () => {
      const token1 = 'test-token-1'
      const token2 = 'test-token-2'

      const hash1 = hashToken(token1)
      const hash2 = hashToken(token2)

      expect(hash1).not.toBe(hash2)
    })
  })

  describe('verifyTokenHash()', () => {
    it('should verify matching token and hash', () => {
      const token = 'test-token-123'
      const hashed = hashToken(token)

      expect(verifyTokenHash(token, hashed)).toBe(true)
    })

    it('should reject non-matching token and hash', () => {
      const token = 'test-token-123'
      const wrongToken = 'wrong-token'
      const hashed = hashToken(token)

      expect(verifyTokenHash(wrongToken, hashed)).toBe(false)
    })

    it('should handle empty strings', () => {
      const token = ''
      const hashed = hashToken(token)

      expect(verifyTokenHash(token, hashed)).toBe(true)
    })
  })
})
