import { teardownTestDatabase } from './setup-test-db'

export default async function globalTeardown() {
  console.log('\n🧹 Global Test Teardown Started\n')

  try {
    await teardownTestDatabase()
  } catch (error) {
    console.error('Global teardown failed:', error)
  }

  console.log('\n✅ Global Test Teardown Complete\n')
}
