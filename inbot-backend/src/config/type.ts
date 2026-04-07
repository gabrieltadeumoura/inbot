export interface IEnvConfig {
  node: {
    env: 'development' | 'production' | 'test'
  }
  server: {
    port: number
    host: string
  }
  database: {
    url: string
  }
  jwt: {
    secret: string
    expiresIn: string
  }
  cors: {
    origin: string
  }
  viaCep: {
    baseURL: string
  }
}
