export const CONTACT_ENDPOINTS = {
  LIST: '/api/v1/contacts',
  CREATE: '/api/v1/contacts',
  UPDATE: (id: number) => `/api/v1/contacts/${id}`,
  DELETE: (id: number) => `/api/v1/contacts/${id}`,
} as const

export const CEP_ENDPOINTS = {
  LOOKUP: (cep: string) => `/api/v1/cep/${cep}`,
} as const

export const CONTACT_QUERY_KEYS = {
  all: ['contacts'] as const,
  list: () => [...CONTACT_QUERY_KEYS.all, 'list'] as const,
  detail: (id: number) => [...CONTACT_QUERY_KEYS.all, 'detail', id] as const,
} as const
