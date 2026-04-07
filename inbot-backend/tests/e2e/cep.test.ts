import request from 'supertest'
import { createTestApp } from '../helpers/app'
import { resetDatabase } from '../helpers/db'
import type { FastifyInstance } from 'fastify'
import * as viaCepContract from '../../src/contracts/via-cep'

jest.mock('../../src/contracts/via-cep')

describe('CEP E2E Tests', () => {
  let app: FastifyInstance

  beforeAll(async () => {
    app = await createTestApp()
  })

  beforeEach(async () => {
    await resetDatabase()
    jest.clearAllMocks()
  })

  afterAll(async () => {
    await app.close()
  })

  describe('GET /api/v1/cep/:cep', () => {
    it('should return address for valid CEP', async () => {
      const mockAddress = {
        cep: '01310-100',
        street: 'Avenida Paulista',
        neighborhood: 'Bela Vista',
        city: 'São Paulo',
        state: 'SP',
      }

      jest.spyOn(viaCepContract, 'fetchAddress').mockResolvedValueOnce(mockAddress)

      const response = await request(app.server).get('/api/v1/cep/01310-100')

      expect(response.status).toBe(200)
      expect(response.body.data).toMatchObject({
        cep: '01310-100',
        street: 'Avenida Paulista',
        neighborhood: 'Bela Vista',
        city: 'São Paulo',
        state: 'SP',
      })
    })

    it('should accept CEP with formatting', async () => {
      const mockAddress = {
        cep: '01310-100',
        street: 'Avenida Paulista',
        neighborhood: 'Bela Vista',
        city: 'São Paulo',
        state: 'SP',
      }

      jest.spyOn(viaCepContract, 'fetchAddress').mockResolvedValueOnce(mockAddress)

      const response = await request(app.server).get('/api/v1/cep/01310-100')

      expect(response.status).toBe(200)
    })

    it('should reject invalid CEP format', async () => {
      const response = await request(app.server).get('/api/v1/cep/123')

      expect(response.status).toBe(400)
    })

    it('should handle CEP not found', async () => {
      jest.spyOn(viaCepContract, 'fetchAddress').mockRejectedValueOnce(new Error('CEP não encontrado'))

      const response = await request(app.server).get('/api/v1/cep/99999999')

      expect(response.status).toBe(400)
      expect(response.body.error).toBeDefined()
    })

    it('should handle ViaCEP API timeout', async () => {
      jest.spyOn(viaCepContract, 'fetchAddress').mockRejectedValueOnce(new Error('Tempo limite excedido ao consultar CEP'))

      const response = await request(app.server).get('/api/v1/cep/01310100')

      expect(response.status).toBe(400)
      expect(response.body.error).toBeDefined()
    })

    it('should handle ViaCEP API errors', async () => {
      jest.spyOn(viaCepContract, 'fetchAddress').mockRejectedValueOnce(new Error('Erro ao consultar CEP'))

      const response = await request(app.server).get('/api/v1/cep/01310100')

      expect(response.status).toBe(400)
      expect(response.body.error).toBeDefined()
    })
  })

  describe('Rate Limiting', () => {
    it('should enforce rate limit on CEP endpoint', async () => {
      const mockAddress = {
        cep: '01310-100',
        street: 'Avenida Paulista',
        neighborhood: 'Bela Vista',
        city: 'São Paulo',
        state: 'SP',
      }

      jest.spyOn(viaCepContract, 'fetchAddress').mockResolvedValue(mockAddress)

      for (let i = 0; i < 30; i++) {
        await request(app.server).get('/api/v1/cep/01310100')
      }

      const response = await request(app.server).get('/api/v1/cep/01310100')

      expect(response.status).toBe(429)
      expect(response.body.error).toContain('Muitas tentativas')
    })
  })
})
