export const AUTH_ROUTES = {
  ME: '/api/v1/auth/me',
  LOGIN: '/api/v1/auth/login',
  LOGOUT: '/api/v1/auth/logout',
  SIGNUP: '/api/v1/auth/signup',
} as const

export const APP_ROUTES = {
  HOME: '/',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
} as const

export const AUTH_QUERY_KEYS = {
  session: ['auth', 'session'] as const,
} as const
