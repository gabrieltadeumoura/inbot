import jwt, { SignOptions } from 'jsonwebtoken'
import { config } from '../config/env'

interface ITokenPayload {
  userId: number
  email: string
}

interface ITokenOptions {
  expiresIn?: string | number
}

export function generateToken(payload: ITokenPayload, options?: ITokenOptions): string {
  const expiresIn = options?.expiresIn || config.jwt.expiresIn
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: expiresIn as SignOptions['expiresIn'],
  })
}

export function verifyToken(token: string): ITokenPayload {
  try {
    return jwt.verify(token, config.jwt.secret) as ITokenPayload
  } catch (error) {
    throw new Error('Token inválido ou expirado')
  }
}
