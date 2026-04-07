import { useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'

import { useAuthSession } from './useAuthQuery'
import { APP_ROUTES } from '../constants'

export function useRequireAuth() {
  const navigate = useNavigate()
  const { data: user, isLoading, isError } = useAuthSession()

  useEffect(() => {
    if (!isLoading && (isError || !user)) {
      navigate({ to: APP_ROUTES.HOME })
    }
  }, [isLoading, isError, user, navigate])

  return {
    user,
    isLoading,
    isAuthenticated: !isError && !!user,
  }
}
