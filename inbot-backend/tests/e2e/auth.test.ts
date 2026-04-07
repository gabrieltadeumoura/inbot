import request from 'supertest'
import { createTestApp } from '../helpers/app'
import { resetDatabase } from '../helpers/db'
import type { FastifyInstance } from 'fastify'

describe('Auth E2E Tests', () => {
  let app: FastifyInstance

  beforeAll(async () => {
    app = await createTestApp()
  })

  beforeEach(async () => {
    await resetDatabase()
  })

  afterAll(async () => {
    await app.close()
  })

  describe('POST /api/v1/auth/signup', () => {
    it('should create new user and return token', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/signup')
        .send({
          fullName: 'John Doe',
          email: 'john@example.com',
          password: 'password123', passwordConfirmation: 'password123',
        })

      expect(response.status).toBe(201)
      expect(response.body).toHaveProperty('data')
      expect(response.body.data).toHaveProperty('user')
      expect(response.body.data).toHaveProperty('token')
      expect(response.body.data.user.email).toBe('john@example.com')
      expect(response.body.data.user.fullName).toBe('John Doe')
      expect(response.headers['set-cookie']).toBeDefined()
    })

    it('should reject signup with invalid email', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/signup')
        .send({
          fullName: 'John Doe',
          email: 'invalid-email',
          password: 'password123', passwordConfirmation: 'password123',
        })

      expect(response.status).toBe(400)
    })

    it('should reject signup with short password', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/signup')
        .send({
          fullName: 'John Doe',
          email: 'john@example.com',
          password: '123',
        })

      expect(response.status).toBe(400)
    })

    it('should reject signup with duplicate email', async () => {
      const userData = {
        fullName: 'John Doe',
        email: 'john@example.com',
        password: 'password123', passwordConfirmation: 'password123',
      }

      await request(app.server).post('/api/v1/auth/signup').send(userData)

      const response = await request(app.server).post('/api/v1/auth/signup').send(userData)

      expect(response.status).toBe(400)
      expect(response.body.error).toContain('Email já cadastrado')
    })
  })

  describe('POST /api/v1/auth/login', () => {
    beforeEach(async () => {
      await request(app.server)
        .post('/api/v1/auth/signup')
        .send({
          fullName: 'John Doe',
          email: 'john@example.com',
          password: 'password123', passwordConfirmation: 'password123',
        })
    })

    it('should login with valid credentials', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/login')
        .send({
          email: 'john@example.com',
          password: 'password123',
        })

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('data')
      expect(response.body.data).toHaveProperty('user')
      expect(response.body.data).toHaveProperty('token')
      expect(response.headers['set-cookie']).toBeDefined()
    })

    it('should reject login with wrong password', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/login')
        .send({
          email: 'john@example.com',
          password: 'wrongpassword',
        })

      expect(response.status).toBe(401)
      expect(response.body.error).toBeDefined()
    })

    it('should reject login with non-existent email', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123',
        })

      expect(response.status).toBe(401)
      expect(response.body.error).toBeDefined()
    })

    it('should reject login with invalid email format', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/login')
        .send({
          email: 'invalid-email',
          password: 'password123',
        })

      expect(response.status).toBe(400)
    })
  })

  describe('GET /api/v1/auth/me', () => {
    let authToken: string

    beforeEach(async () => {
      const signupResponse = await request(app.server)
        .post('/api/v1/auth/signup')
        .send({
          fullName: 'Me User',
          email: 'me@example.com',
          password: 'password123', passwordConfirmation: 'password123',
        })

      authToken = signupResponse.body.data.token
    })

    it('should return user data with valid token', async () => {
      const response = await request(app.server)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.data.user.email).toBe('me@example.com')
      expect(response.body.data.user.fullName).toBe('Me User')
    })

    it('should reject request without token', async () => {
      const response = await request(app.server).get('/api/v1/auth/me')

      expect(response.status).toBe(401)
      expect(response.body.error).toBeDefined()
    })

    it('should reject request with invalid token', async () => {
      const response = await request(app.server)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid-token')

      expect(response.status).toBe(401)
      expect(response.body.error).toBeDefined()
    })
  })

  describe('POST /api/v1/auth/logout', () => {
    let authToken: string

    beforeEach(async () => {
      const signupResponse = await request(app.server)
        .post('/api/v1/auth/signup')
        .send({
          fullName: 'Logout User',
          email: 'logout@example.com',
          password: 'password123', passwordConfirmation: 'password123',
        })

      authToken = signupResponse.body.data.token
    })

    it('should logout successfully with valid token', async () => {
      const response = await request(app.server)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(204)
    })

    it('should reject logout without token', async () => {
      const response = await request(app.server).post('/api/v1/auth/logout')

      expect(response.status).toBe(401)
    })

    it('should not allow using token after logout', async () => {
      await request(app.server)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${authToken}`)

      const response = await request(app.server)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(401)
    })
  })
})
