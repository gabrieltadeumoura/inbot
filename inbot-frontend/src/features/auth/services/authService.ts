import { api } from '../../../lib/api'
import { AUTH_ROUTES } from '../constants'

export type AuthUser = {
  id: number
  email: string
  fullName: string | null
}

export type LoginCredentials = {
  email: string
  password: string
}

export type SignupData = {
  email: string
  password: string
  passwordConfirmation: string
  fullName?: string
}

export async function checkAuth(): Promise<AuthUser> {
  const { data } = await api.get<{ data: AuthUser }>(AUTH_ROUTES.ME)
  return data.data
}

export async function login(credentials: LoginCredentials): Promise<void> {
  await api.post(AUTH_ROUTES.LOGIN, credentials)
}

export async function logout(): Promise<void> {
  await api.post(AUTH_ROUTES.LOGOUT)
}

export async function signup(data: SignupData): Promise<void> {
  await api.post(AUTH_ROUTES.SIGNUP, data)
}
