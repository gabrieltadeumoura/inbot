import { User, Contact } from '@prisma/client'
import { hash } from '../../src/utils/hash'
import { generateToken } from '../../src/utils/jwt'
import { hashToken } from '../../src/utils/token-hash'
import { prisma } from '../../src/lib/prisma'

/**
 * Resets the test database by truncating all tables.
 * This ensures each test starts with a clean slate.
 */
export async function resetDatabase(): Promise<void> {
  const tables = ['auth_access_tokens', 'contacts', 'users', 'rate_limits']

  for (const table of tables) {
    await prisma.$executeRawUnsafe(`TRUNCATE TABLE "${table}" RESTART IDENTITY CASCADE`)
  }
}

export async function createTestUser(
  data: Partial<User> = {}
): Promise<User> {
  const defaultUser = {
    fullName: 'Test User',
    email: 'test@example.com',
    password: await hash('password123'),
  }

  return await prisma.user.create({
    data: { ...defaultUser, ...data },
  })
}

export async function createTestContact(
  userId: number,
  data: Partial<Contact> = {}
): Promise<Contact> {
  const defaultContact = {
    userId,
    name: 'Test Contact',
    email: 'test@example.com',
    cpf: '12345678909',
    phone: '11987654321',
    cep: '01310-100',
    street: 'Rua Teste',
    number: '100',
    neighborhood: 'Bairro Teste',
    city: 'São Paulo',
    state: 'SP',
    complement: null,
  }

  return await prisma.contact.create({
    data: { ...defaultContact, ...data },
  })
}

export async function generateTestToken(
  userId: number,
  email: string
): Promise<string> {
  const token = generateToken({ userId, email })
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

  await prisma.accessToken.create({
    data: {
      tokenableId: userId,
      hash: hashToken(token),
      type: 'auth_token',
      abilities: '*',
      expiresAt,
      lastUsedAt: new Date(),
    },
  })

  return token
}

export { prisma }
