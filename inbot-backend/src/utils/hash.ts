import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 10

export async function hash(value: string): Promise<string> {
  return bcrypt.hash(value, SALT_ROUNDS)
}

export async function verify(plain: string, hashed: string): Promise<boolean> {
  return bcrypt.compare(plain, hashed)
}
