import { apiFetch } from './client'
import type { AuthTokens, UserRole } from './types'

export interface LoginInput {
  phone: string
  password: string
  role?: UserRole
}

export function login(input: LoginInput): Promise<AuthTokens> {
  return apiFetch<AuthTokens>('/auth/login', { method: 'POST', body: input })
}

export interface OtpRequestInput {
  phone: string
}

// Always the same generic response regardless of whether the phone is
// registered — the backend deliberately doesn't leak that. Don't imply
// success/failure beyond that in the UI either.
export function requestOtp(input: OtpRequestInput): Promise<{ message: string }> {
  return apiFetch('/auth/otp/request', { method: 'POST', body: input })
}

export interface OtpVerifyInput {
  phone: string
  code: string
  role?: UserRole
}

export function verifyOtp(input: OtpVerifyInput): Promise<AuthTokens> {
  return apiFetch<AuthTokens>('/auth/otp/verify', { method: 'POST', body: input })
}
