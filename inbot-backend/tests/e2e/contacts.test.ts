import request from 'supertest'
import { createTestApp } from '../helpers/app'
import { resetDatabase } from '../helpers/db'
import type { FastifyInstance } from 'fastify'

describe('Contacts E2E Tests', () => {
  let app: FastifyInstance
  let authToken: string
  let userId: number

  beforeAll(async () => {
    app = await createTestApp()
  })

  beforeEach(async () => {
    await resetDatabase()

    const signupResponse = await request(app.server)
      .post('/api/v1/auth/signup')
      .send({
        fullName: 'John Doe',
        email: 'john@example.com',
        password: 'password123', passwordConfirmation: 'password123',
      })

    authToken = signupResponse.body.data.token
    userId = signupResponse.body.data.user.id
  })

  afterAll(async () => {
    await app.close()
  })

  describe('POST /api/v1/contacts', () => {
    it('should create new contact', async () => {
      const contactData = {
        name: 'Jane Smith',
        email: 'jane@example.com',
        cpf: '12345678909',
        phone: '11987654321',
        cep: '01310-100',
        street: 'Av Paulista',
        number: '1000',
        neighborhood: 'Bela Vista',
        city: 'São Paulo',
        state: 'SP',
      }

      const response = await request(app.server)
        .post('/api/v1/contacts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(contactData)

      expect(response.status).toBe(201)
      expect(response.body.data).toMatchObject({
        name: 'Jane Smith',
        email: 'jane@example.com',
        cpf: '12345678909',
      })
      expect(response.body.data.id).toBeDefined()
    })

    it('should reject creating contact without auth', async () => {
      const response = await request(app.server)
        .post('/api/v1/contacts')
        .send({
          name: 'Jane Smith',
          email: 'jane@example.com',
          cpf: '12345678909',
          phone: '11987654321',
          cep: '01310-100',
          street: 'Av Paulista',
          number: '1000',
          neighborhood: 'Bela Vista',
          city: 'São Paulo',
          state: 'SP',
        })

      expect(response.status).toBe(401)
    })

    it('should reject contact with invalid CPF', async () => {
      const response = await request(app.server)
        .post('/api/v1/contacts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Jane Smith',
          email: 'jane@example.com',
          cpf: '00000000000',
          phone: '11987654321',
          cep: '01310-100',
          street: 'Av Paulista',
          number: '1000',
          neighborhood: 'Bela Vista',
          city: 'São Paulo',
          state: 'SP',
        })

      expect(response.status).toBe(400)
    })

    it('should reject duplicate CPF for same user', async () => {
      const contactData = {
        name: 'Jane Smith',
        email: 'jane@example.com',
        cpf: '12345678909',
        phone: '11987654321',
        cep: '01310-100',
        street: 'Av Paulista',
        number: '1000',
        neighborhood: 'Bela Vista',
        city: 'São Paulo',
        state: 'SP',
      }

      await request(app.server)
        .post('/api/v1/contacts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(contactData)

      const response = await request(app.server)
        .post('/api/v1/contacts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ ...contactData, email: 'another@example.com' })

      expect(response.status).toBe(400)
      expect(response.body.error).toContain('CPF já cadastrado para este usuário')
    })
  })

  describe('GET /api/v1/contacts', () => {
    it('should list all contacts', async () => {
      await request(app.server)
        .post('/api/v1/contacts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Contact 1',
          email: 'contact1@example.com',
          cpf: '12345678909',
          phone: '11987654321',
          cep: '01310-100',
          street: 'Av Paulista',
          number: '1000',
          neighborhood: 'Bela Vista',
          city: 'São Paulo',
          state: 'SP',
        })

      await request(app.server)
        .post('/api/v1/contacts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Contact 2',
          email: 'contact2@example.com',
          cpf: '11144477735',
          phone: '11987654322',
          cep: '01310-200',
          street: 'Av Paulista',
          number: '2000',
          neighborhood: 'Bela Vista',
          city: 'São Paulo',
          state: 'SP',
        })

      const response = await request(app.server)
        .get('/api/v1/contacts')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.data).toHaveLength(2)
      expect(response.body.data[0].name).toBe('Contact 1')
    })

    it('should return empty array when no contacts', async () => {
      const response = await request(app.server)
        .get('/api/v1/contacts')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.data).toHaveLength(0)
    })

    it('should reject listing without auth', async () => {
      const response = await request(app.server).get('/api/v1/contacts')

      expect(response.status).toBe(401)
    })
  })

  describe('GET /api/v1/contacts/:id', () => {
    let contactId: number

    beforeEach(async () => {
      const createResponse = await request(app.server)
        .post('/api/v1/contacts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Jane Smith',
          email: 'jane@example.com',
          cpf: '12345678909',
          phone: '11987654321',
          cep: '01310-100',
          street: 'Av Paulista',
          number: '1000',
          neighborhood: 'Bela Vista',
          city: 'São Paulo',
          state: 'SP',
        })

      contactId = createResponse.body.data.id
    })

    it('should get contact by id', async () => {
      const response = await request(app.server)
        .get(`/api/v1/contacts/${contactId}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.data.id).toBe(contactId)
      expect(response.body.data.name).toBe('Jane Smith')
    })

    it('should return 404 for non-existent contact', async () => {
      const response = await request(app.server)
        .get('/api/v1/contacts/99999')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(404)
    })

    it('should reject getting contact without auth', async () => {
      const response = await request(app.server).get(`/api/v1/contacts/${contactId}`)

      expect(response.status).toBe(401)
    })
  })

  describe('PUT /api/v1/contacts/:id', () => {
    let contactId: number

    beforeEach(async () => {
      const createResponse = await request(app.server)
        .post('/api/v1/contacts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Jane Smith',
          email: 'jane@example.com',
          cpf: '12345678909',
          phone: '11987654321',
          cep: '01310-100',
          street: 'Av Paulista',
          number: '1000',
          neighborhood: 'Bela Vista',
          city: 'São Paulo',
          state: 'SP',
        })

      contactId = createResponse.body.data.id
    })

    it('should update contact', async () => {
      const response = await request(app.server)
        .put(`/api/v1/contacts/${contactId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Jane Updated',
          phone: '11999999999',
        })

      expect(response.status).toBe(200)
      expect(response.body.data.name).toBe('Jane Updated')
      expect(response.body.data.phone).toBe('11999999999')
    })

    it('should return 404 when updating non-existent contact', async () => {
      const response = await request(app.server)
        .put('/api/v1/contacts/99999')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated Name',
        })

      expect(response.status).toBe(404)
    })

    it('should reject updating without auth', async () => {
      const response = await request(app.server)
        .put(`/api/v1/contacts/${contactId}`)
        .send({
          name: 'Updated Name',
        })

      expect(response.status).toBe(401)
    })
  })

  describe('DELETE /api/v1/contacts/:id', () => {
    let contactId: number

    beforeEach(async () => {
      const createResponse = await request(app.server)
        .post('/api/v1/contacts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Jane Smith',
          email: 'jane@example.com',
          cpf: '12345678909',
          phone: '11987654321',
          cep: '01310-100',
          street: 'Av Paulista',
          number: '1000',
          neighborhood: 'Bela Vista',
          city: 'São Paulo',
          state: 'SP',
        })

      contactId = createResponse.body.data.id
    })

    it('should delete contact', async () => {
      const response = await request(app.server)
        .delete(`/api/v1/contacts/${contactId}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(204)

      const getResponse = await request(app.server)
        .get(`/api/v1/contacts/${contactId}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(getResponse.status).toBe(404)
    })

    it('should return 404 when deleting non-existent contact', async () => {
      const response = await request(app.server)
        .delete('/api/v1/contacts/99999')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(404)
    })

    it('should reject deleting without auth', async () => {
      const response = await request(app.server).delete(`/api/v1/contacts/${contactId}`)

      expect(response.status).toBe(401)
    })
  })
})
