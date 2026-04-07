import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  getContacts,
  createContact,
  updateContact,
  deleteContact,
} from '../services/contactService'
import type {
  CreateContactPayload,
  UpdateContactPayload,
} from '../services/contactService'
import { CONTACT_QUERY_KEYS } from '../constants'

export function useContacts() {
  return useQuery({
    queryKey: CONTACT_QUERY_KEYS.list(),
    queryFn: getContacts,
  })
}

export function useCreateContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateContactPayload) => createContact(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: CONTACT_QUERY_KEYS.list(),
      })
    },
  })
}

export function useUpdateContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number
      payload: UpdateContactPayload
    }) => updateContact(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: CONTACT_QUERY_KEYS.list(),
      })
    },
  })
}

export function useDeleteContact() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => deleteContact(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: CONTACT_QUERY_KEYS.list(),
      })
    },
  })
}
