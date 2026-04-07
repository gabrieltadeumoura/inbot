import dotenv from 'dotenv'
import path from 'node:path'

dotenv.config({ path: path.resolve(__dirname, '../.env.test') })

afterAll(async () => {
  const { prisma } = await import('./helpers/db')
  await prisma.$disconnect()
})
