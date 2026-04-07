import dotenv from 'dotenv'
import path from 'node:path'
import pg from 'pg'

const { Client } = pg

dotenv.config({ path: path.resolve(__dirname, '../.env.test') })

async function createTestDatabase() {
  const dbUrl = process.env.DATABASE_URL

  if (!dbUrl) {
    throw new Error('DATABASE_URL not found in .env.test')
  }

  const url = new URL(dbUrl)
  const dbName = url.pathname.slice(1)
  const dbUser = url.username
  const dbPassword = url.password
  const dbHost = url.hostname
  const dbPort = url.port || '5432'

  console.log(`🔍 Checking if test database '${dbName}' exists...`)

  const client = new Client({
    host: dbHost,
    port: parseInt(dbPort),
    user: dbUser,
    password: dbPassword,
    database: 'postgres',
  })

  try {
    await client.connect()

    const result = await client.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [dbName])

    if (result.rows.length > 0) {
      console.info(`Test database '${dbName}' already exists`)
    } else {
      console.info(`Creating test database '${dbName}'...`)
      await client.query(`CREATE DATABASE "${dbName}"`)
      console.info(` Test database '${dbName}' created successfully`)
    }
  } catch (error: any) {
    console.error('Error managing test database:', error.message)
    throw error
  } finally {
    await client.end()
  }
}

createTestDatabase().catch((error) => {
  console.error(error)
  process.exit(1)
})
