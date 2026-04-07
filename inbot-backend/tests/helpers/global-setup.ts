import dotenv from 'dotenv'
import path from 'node:path'
import { setupTestDatabase } from './setup-test-db'

dotenv.config({ path: path.resolve(__dirname, '../../.env.test') })

export default async function globalSetup() {
  console.log('\n🔧 Global Test Setup Started\n')

  try {
    await setupTestDatabase()
  } catch (error) {
    console.error('Global setup failed:', error)
    throw error
  }

  console.log('\n✅ Global Test Setup Complete\n')
}
