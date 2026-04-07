import { exec } from 'node:child_process'
import { promisify } from 'node:util'

const execAsync = promisify(exec)

export async function setupTestDatabase() {
  const dbUrl = process.env.DATABASE_URL

  if (!dbUrl) {
    throw new Error('DATABASE_URL not found in environment variables')
  }

  console.log('Setting up test database...')

  try {
    console.log('Pushing schema to test database...')
    await execAsync('npx prisma db push', {
      env: { ...process.env, DATABASE_URL: dbUrl },
    })

    console.log('Test database setup complete!')
  } catch (error: any) {
    console.error('Failed to setup test database:', error.message)
    throw error
  }
}

export async function teardownTestDatabase() {
  console.log('Test database teardown complete!')
}
