import { CookieSerializeOptions } from '@fastify/cookie'
import { config } from './env'

export const COOKIE_NAME = 'auth_token'

/**
 * Cookie configuration for authentication tokens
 *
 * Security notes:
 * - httpOnly: Prevents JavaScript access (XSS protection)
 * - secure: HTTPS only in production
 * - sameSite: 'strict' provides CSRF protection for modern browsers
 *
 * For enhanced CSRF protection, consider:
 * - Using Authorization header instead of cookies for SPA clients
 * - Implementing @fastify/csrf-protection if cookie-based auth is required
 */
export const cookieOptions: CookieSerializeOptions = {
  httpOnly: true,
  secure: config.node.env === 'production',
  sameSite: 'strict',
  path: '/',
  maxAge: 7 * 24 * 60 * 60,
}
