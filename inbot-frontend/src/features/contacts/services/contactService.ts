import { api } from '../../../lib/api'
import type { Contact } from '../types'
import { CONTACT_ENDPOINTS } from '../constants'

export type CreateContactPayload = {
  name: string
  email: string
  cpf?: string
  phone: string
  cep: string
  street: string
  number: string
  complement: string | null
  neighborhood: string
  city: string
  state: string
}

export type UpdateContactPayload = CreateContactPayload

function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}

function formatCepDigits(digits: string): string {
  if (digits.length !== 8) return digits
  return `${digits.slice(0, 5)}-${digits.slice(5)}`
}

export function buildContactPayload(values: {
  name: string
  email: string
  cpf: string
  phone: string
  cep: string
  street: string
  number: string
  complement?: string
  neighborhood: string
  city: string
  state: string
}): CreateContactPayload {
  const payload: CreateContactPayload = {
    name: values.name,
    email: values.email,
    phone: values.phone,
    cep: formatCepDigits(onlyDigits(values.cep)),
    street: values.street,
    number: values.number,
    complement: (values.complement ?? '').trim() || null,
    neighborhood: values.neighborhood,
    city: values.city,
    state: values.state.trim().toUpperCase(),
  }

  if (values.cpf.trim()) {
    payload.cpf = onlyDigits(values.cpf)
  }

  return payload
}

export async function getContacts(): Promise<Contact[]> {
  const { data } = await api.get<{ data: Contact[] }>(CONTACT_ENDPOINTS.LIST)
  return data.data
}

export async function createContact(
  payload: CreateContactPayload,
): Promise<Contact> {
  const { data } = await api.post<{ data: Contact }>(
    CONTACT_ENDPOINTS.CREATE,
    payload,
  )
  return data.data
}

export async function updateContact(
  id: number,
  payload: UpdateContactPayload,
): Promise<Contact> {
  const { data } = await api.put<{ data: Contact }>(
    CONTACT_ENDPOINTS.UPDATE(id),
    payload,
  )
  return data.data
}

export async function deleteContact(id: number): Promise<void> {
  await api.delete(CONTACT_ENDPOINTS.DELETE(id))
}
