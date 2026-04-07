import crypto from 'node:crypto'

/**
 * Generates a SHA-256 hash of a token for secure storage
 * @param token - The JWT token to hash
 * @returns The hashed token as a hex string
 */
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

/**
 * Verifies if a plain token matches a hashed token
 * @param plainToken - The plain JWT token
 * @param hashedToken - The stored hash
 * @returns True if tokens match
 */
export function verifyTokenHash(plainToken: string, hashedToken: string): boolean {
  const hash = hashToken(plainToken)
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(hashedToken))
}
