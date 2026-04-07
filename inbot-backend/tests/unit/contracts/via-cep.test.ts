import axios from 'axios'

const mockGet = jest.fn()

jest.mock('axios', () => ({
  create: jest.fn(() => ({
    get: mockGet,
  })),
  isAxiosError: jest.fn(),
}))

const { fetchAddress } = require('../../../src/contracts/via-cep')

describe('ViaCEP Contract', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('fetchAddress()', () => {
    it('should fetch address for valid CEP', async () => {
      const mockResponse = {
        data: {
          cep: '01310-100',
          logradouro: 'Avenida Paulista',
          complemento: '',
          bairro: 'Bela Vista',
          localidade: 'São Paulo',
          uf: 'SP',
        },
      }

      mockGet.mockResolvedValueOnce(mockResponse)

      const result = await fetchAddress('01310-100')

      expect(result).toEqual({
        cep: '01310-100',
        street: 'Avenida Paulista',
        neighborhood: 'Bela Vista',
        city: 'São Paulo',
        state: 'SP',
      })
    })

    it('should throw error for invalid CEP length', async () => {
      await expect(fetchAddress('123')).rejects.toThrow('CEP deve conter 8 dígitos')
    })

    it('should throw error when ViaCEP returns erro: true', async () => {
      const mockResponse = {
        data: {
          erro: true,
        },
      }

      mockGet.mockResolvedValueOnce(mockResponse)

      await expect(fetchAddress('99999999')).rejects.toThrow('CEP não encontrado')
    })

    it('should throw error on timeout (ECONNABORTED)', async () => {
      const error = {
        code: 'ECONNABORTED',
        isAxiosError: true,
      }

      mockGet.mockRejectedValueOnce(error)
      ;(axios.isAxiosError as unknown as jest.Mock).mockReturnValueOnce(true)

      await expect(fetchAddress('01310100')).rejects.toThrow(
        'Tempo limite excedido ao consultar CEP'
      )
    })

    it('should throw error on 400 status', async () => {
      const error = {
        response: { status: 400 },
        isAxiosError: true,
      }

      mockGet.mockRejectedValueOnce(error)
      ;(axios.isAxiosError as unknown as jest.Mock).mockReturnValueOnce(true)

      await expect(fetchAddress('01310100')).rejects.toThrow('CEP inválido')
    })

    it('should handle generic axios errors', async () => {
      const error = {
        isAxiosError: true,
      }

      mockGet.mockRejectedValueOnce(error)
      ;(axios.isAxiosError as unknown as jest.Mock).mockReturnValueOnce(true)

      await expect(fetchAddress('01310100')).rejects.toThrow('Erro ao consultar CEP')
    })
  })
})
