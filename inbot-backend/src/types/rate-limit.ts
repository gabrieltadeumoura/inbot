import { FastifyRequest } from 'fastify'

export interface IRateLimitOptions {
  max: number
  timeWindow: number
  keyGenerator: (request: FastifyRequest) => string
}

export interface IRateLimitResult {
  allowed: boolean
  limit: number
  remaining: number
  reset: number
}
