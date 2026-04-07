import { IEnvConfig } from './type'

function validateEnv(): IEnvConfig {
  const requiredEnvVars = [
    'NODE_ENV',
    'PORT',
    'HOST',
    'DATABASE_URL',
    'DB_USER',
    'DB_PASSWORD',
    'DB_NAME',
    'DB_PORT',
    'JWT_SECRET',
    'CORS_ORIGIN',
    'VIACEP_BASE_URL',
  ] as const

  const missing: string[] = []

  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      missing.push(envVar)
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
        'Please check your .env file and ensure all required variables are set.'
    )
  }

  const jwtSecret = process.env.JWT_SECRET!
  if (jwtSecret.length < 32) {
    throw new Error(
      'JWT_SECRET must be at least 32 characters long for security. ' +
        'Generate a secure secret using: openssl rand -base64 32'
    )
  }

  const port = Number(process.env.PORT)
  if (Number.isNaN(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid number between 1 and 65535')
  }

  const nodeEnv = process.env.NODE_ENV
  if (nodeEnv !== 'development' && nodeEnv !== 'production' && nodeEnv !== 'test') {
    throw new Error('NODE_ENV must be either "development", "production", or "test"')
  }

  return {
    node: {
      env: nodeEnv,
    },
    server: {
      port,
      host: process.env.HOST!,
    },
    database: {
      url: process.env.DATABASE_URL!,
    },
    jwt: {
      secret: jwtSecret,
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },
    cors: {
      origin: process.env.CORS_ORIGIN!,
    },
    viaCep: {
      baseURL: process.env.VIACEP_BASE_URL!,
    },
  }
}

export const config = validateEnv()
