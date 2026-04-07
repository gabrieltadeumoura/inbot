import { api } from '../../../lib/api'
import { CEP_ENDPOINTS } from '../constants'

export type CepData = {
  cep: string
  street: string
  neighborhood: string
  city: string
  state: string
}

function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}

function formatCepDigits(digits: string): string {
  if (digits.length !== 8) return digits
  return `${digits.slice(0, 5)}-${digits.slice(5)}`
}

export async function lookupCep(cep: string): Promise<CepData> {
  const digits = onlyDigits(cep)
  if (digits.length !== 8) {
    throw new Error('CEP deve ter 8 dígitos')
  }

  const formatted = formatCepDigits(digits)
  const { data } = await api.get<{ data: CepData }>(
    CEP_ENDPOINTS.LOOKUP(formatted),
  )
  return data.data
}
