import { useMutation } from '@tanstack/react-query'

import { lookupCep } from '../services/cepService'

export function useCepLookup() {
  return useMutation({
    mutationFn: (cep: string) => lookupCep(cep),
  })
}
