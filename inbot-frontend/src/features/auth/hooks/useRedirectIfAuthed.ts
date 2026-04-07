import { useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'

import { useAuthSession } from './useAuthQuery'
import { APP_ROUTES } from '../constants'

export function useRedirectIfAuthed() {
  const navigate = useNavigate()
  const { data: user, isLoading } = useAuthSession()

  useEffect(() => {
    if (!isLoading && user) {
      navigate({ to: APP_ROUTES.DASHBOARD })
    }
  }, [isLoading, user, navigate])

  return {
    isLoading,
    isAuthenticated: !!user,
  }
}
