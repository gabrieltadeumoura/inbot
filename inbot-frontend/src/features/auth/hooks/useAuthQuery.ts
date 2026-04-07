import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'

import { checkAuth, login, logout, signup } from '../services/authService'
import type { LoginCredentials, SignupData } from '../services/authService'
import { AUTH_QUERY_KEYS, APP_ROUTES } from '../constants'

export function useAuthSession() {
  return useQuery({
    queryKey: AUTH_QUERY_KEYS.session,
    queryFn: checkAuth,
    retry: false,
    staleTime: Infinity,
  })
}

export function useLoginMutation() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => login(credentials),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.session })
      navigate({ to: APP_ROUTES.DASHBOARD })
    },
  })
}

export function useSignupMutation() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: SignupData) => signup(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.session })
      navigate({ to: APP_ROUTES.DASHBOARD })
    },
  })
}

export function useLogoutMutation() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.clear()
      navigate({ to: APP_ROUTES.HOME })
    },
  })
}
