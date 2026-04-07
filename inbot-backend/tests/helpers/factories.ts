import { User, Contact } from '@prisma/client'

/**
 * Factory function to generate user data for testing.
 * Uses timestamp-based emails to ensure uniqueness.
 *
 * @param overrides - Partial user data to override defaults
 * @returns User data without id and timestamps
 */
export function userFactory(
  overrides: Partial<User> = {}
): Omit<User, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    email: `user-${Date.now()}@example.com`,
    fullName: 'Factory User',
    password: 'hashed_password',
    ...overrides,
  }
}

/**
 * Factory function to generate contact data for testing.
 * Uses timestamp-based emails and CPF to ensure uniqueness.
 *
 * @param userId - ID of the user who owns this contact
 * @param overrides - Partial contact data to override defaults
 * @returns Contact data without id and timestamps
 */
export function contactFactory(
  userId: number,
  overrides: Partial<Contact> = {}
): Omit<Contact, 'id' | 'createdAt' | 'updatedAt'> {
  const timestamp = Date.now()
  return {
    userId,
    name: 'Factory Contact',
    email: `contact-${timestamp}@example.com`,
    cpf: `${timestamp}`.padStart(11, '0').slice(0, 11),
    phone: '11987654321',
    cep: '01310-100',
    street: 'Rua Teste',
    number: '100',
    neighborhood: 'Bairro Teste',
    city: 'São Paulo',
    state: 'SP',
    complement: null,
    ...overrides,
  }
}
