import { hash, verify } from '../../../src/utils/hash'

describe('Hash Utils', () => {
  describe('hash()', () => {
    it('should generate bcrypt hash', async () => {
      const password = 'password123'
      const hashed = await hash(password)

      expect(hashed).toBeDefined()
      expect(hashed).not.toBe(password)
      expect(hashed.length).toBeGreaterThan(0)
      expect(hashed).toMatch(/^\$2[ayb]\$.{56}$/)
    })

    it('should generate different hashes for same input (salt)', async () => {
      const password = 'password123'
      const hash1 = await hash(password)
      const hash2 = await hash(password)

      expect(hash1).not.toBe(hash2)
    })
  })

  describe('verify()', () => {
    it('should verify correct password', async () => {
      const password = 'password123'
      const hashed = await hash(password)

      const isValid = await verify(password, hashed)
      expect(isValid).toBe(true)
    })

    it('should reject incorrect password', async () => {
      const password = 'password123'
      const hashed = await hash(password)

      const isValid = await verify('wrongpassword', hashed)
      expect(isValid).toBe(false)
    })

    it('should handle empty password', async () => {
      const password = ''
      const hashed = await hash(password)

      const isValid = await verify(password, hashed)
      expect(isValid).toBe(true)
    })
  })
})
