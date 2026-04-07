import { FastifyReply, FastifyRequest } from 'fastify'
import { prisma } from '../lib/prisma'
import { IRateLimitOptions, IRateLimitResult } from '../types/rate-limit'

export async function checkRateLimit(
  request: FastifyRequest,
  options: IRateLimitOptions
): Promise<IRateLimitResult> {
  const key = options.keyGenerator(request)
  const now = Date.now()
  const windowStart = now - options.timeWindow

  const rateLimit = await prisma.rateLimit.findUnique({
    where: { key },
  })

  if (!rateLimit || (rateLimit.expire && Number(rateLimit.expire) < now)) {
    const resetTime = now + options.timeWindow
    await prisma.rateLimit.upsert({
      where: { key },
      create: {
        key,
        points: 1,
        expire: BigInt(resetTime),
      },
      update: {
        points: 1,
        expire: BigInt(resetTime),
      },
    })
    return {
      allowed: true,
      limit: options.max,
      remaining: options.max - 1,
      reset: resetTime,
    }
  }

  const resetTime = Number(rateLimit.expire)

  if (rateLimit.points >= options.max) {
    request.log.warn({
      event: 'rate_limit.exceeded',
      key,
      ip: request.ip,
      url: request.url,
    })
    return {
      allowed: false,
      limit: options.max,
      remaining: 0,
      reset: resetTime,
    }
  }

  await prisma.rateLimit.update({
    where: { key },
    data: {
      points: rateLimit.points + 1,
    },
  })

  return {
    allowed: true,
    limit: options.max,
    remaining: options.max - (rateLimit.points + 1),
    reset: resetTime,
  }
}

export function setRateLimitHeaders(reply: FastifyReply, result: IRateLimitResult) {
  reply.header('X-RateLimit-Limit', result.limit.toString())
  reply.header('X-RateLimit-Remaining', result.remaining.toString())
  reply.header('X-RateLimit-Reset', Math.ceil(result.reset / 1000).toString())
}

export const rateLimitConfigs = {
  login: (email: string, ip: string) => ({
    max: 5,
    timeWindow: 15 * 60 * 1000,
    keyGenerator: () => `login_${ip}_${email}`,
  }),

  signup: (ip: string) => ({
    max: 3,
    timeWindow: 60 * 60 * 1000,
    keyGenerator: () => `signup_${ip}`,
  }),

  cep: (ip: string) => ({
    max: 30,
    timeWindow: 60 * 1000,
    keyGenerator: () => `cep_${ip}`,
  }),

  global: (ip: string) => ({
    max: 60,
    timeWindow: 60 * 1000,
    keyGenerator: () => `global_${ip}`,
  }),
}
