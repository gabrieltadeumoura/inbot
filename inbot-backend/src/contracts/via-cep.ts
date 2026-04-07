import axios, { AxiosInstance } from 'axios'
import axiosRetry from 'axios-retry'
import CircuitBreaker from 'opossum'
import { config } from '../config/env'
import { InMemoryCache } from '../lib/cache'
import { IAddressResponse, IViaCepResponse } from './types'

const CACHE_TTL_SECONDS = 24 * 60 * 60
const cepCache = new InMemoryCache<IAddressResponse>()

const viaCepApi: AxiosInstance = axios.create({
  baseURL: config.viaCep.baseURL,
  timeout: 5000,
  headers: {
    Accept: 'application/json',
  },
})

axiosRetry(viaCepApi, {
  retries: 3,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    return (
      axiosRetry.isNetworkOrIdempotentRequestError(error) ||
      (error.response?.status !== undefined && error.response.status >= 500)
    )
  },
  onRetry: (retryCount, error) => {
    console.warn(`[ViaCEP] Retry attempt ${retryCount} after error: ${error.message}`)
  },
})

async function fetchFromViaCep(cleanCep: string): Promise<IAddressResponse> {
  const { data } = await viaCepApi.get<IViaCepResponse>(`/${cleanCep}/json/`)

  if (data.erro) {
    throw new Error('CEP não encontrado')
  }

  return {
    cep: data.cep,
    street: data.logradouro,
    neighborhood: data.bairro,
    city: data.localidade,
    state: data.uf,
  }
}

const circuitBreakerOptions = {
  timeout: 8000,
  errorThresholdPercentage: 50,
  resetTimeout: 30000,
  volumeThreshold: 5,
  name: 'viaCepCircuitBreaker',
}

const viaCepBreaker = new CircuitBreaker(fetchFromViaCep, circuitBreakerOptions)

viaCepBreaker.on('open', () => {
  console.error('[ViaCEP Circuit Breaker] Circuit opened - too many failures')
})

viaCepBreaker.on('halfOpen', () => {
  console.warn('[ViaCEP Circuit Breaker] Circuit half-open - testing service')
})

viaCepBreaker.on('close', () => {
  console.info('[ViaCEP Circuit Breaker] Circuit closed - service healthy')
})

viaCepBreaker.fallback(() => {
  throw new Error(
    'Serviço de consulta de CEP temporariamente indisponível. Tente novamente em alguns instantes.'
  )
})

export async function fetchAddress(cep: string): Promise<IAddressResponse> {
  const cleanCep = cep.replace(/\D/g, '')

  if (cleanCep.length !== 8) {
    throw new Error('CEP deve conter 8 dígitos')
  }

  const cachedAddress = cepCache.get(cleanCep)
  if (cachedAddress) {
    return cachedAddress
  }

  try {
    const address = await viaCepBreaker.fire(cleanCep)

    cepCache.set(cleanCep, address, CACHE_TTL_SECONDS)

    return address
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        throw new Error('Tempo limite excedido ao consultar CEP')
      }
      if (error.response?.status === 400) {
        throw new Error('CEP inválido')
      }
      if (error.response?.status === 429) {
        throw new Error('Muitas requisições. Tente novamente em alguns instantes.')
      }
      throw new Error('Erro ao consultar CEP')
    }
    throw error
  }
}

export function getCacheStats() {
  return {
    size: cepCache.size(),
    circuitBreakerStats: viaCepBreaker.stats,
  }
}
