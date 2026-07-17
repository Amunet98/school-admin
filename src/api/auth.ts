import { apiFetch } from './client'
import type { AuthTokens } from './types'

export interface LoginInput {
  phone: string
  password: string
}

export function login(input: LoginInput): Promise<AuthTokens> {
  return apiFetch<AuthTokens>('/auth/login', { method: 'POST', body: input })
}
