import type { ApiErrorBody, AuthTokens } from './types'

const API_BASE = import.meta.env.VITE_API_BASE ?? '/api/v1'
const REFRESH_TOKEN_KEY = 'school_admin.refresh_token'

export class ApiError extends Error {
  statusCode: number
  body: ApiErrorBody | null

  constructor(statusCode: number, message: string, body: ApiErrorBody | null = null) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.body = body
  }
}

// Access token is kept in memory only (never localStorage) — cleared on reload by design.
let accessToken: string | null = null
// Refresh token persists across reloads so a page refresh doesn't force re-login.
let refreshToken: string | null = localStorage.getItem(REFRESH_TOKEN_KEY)

let onUnauthorized: (() => void) | null = null

export function setTokens(tokens: AuthTokens | null) {
  if (tokens) {
    accessToken = tokens.access_token
    refreshToken = tokens.refresh_token
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh_token)
  } else {
    accessToken = null
    refreshToken = null
    localStorage.removeItem(REFRESH_TOKEN_KEY)
  }
}

export function getAccessToken() {
  return accessToken
}

export function getRefreshToken() {
  return refreshToken
}

export function registerUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

function extractMessage(body: ApiErrorBody | null, fallback: string): string {
  if (!body) return fallback
  if (Array.isArray(body.message)) return body.message.join(', ')
  return body.message || fallback
}

async function parseErrorBody(res: Response): Promise<ApiErrorBody | null> {
  try {
    return (await res.json()) as ApiErrorBody
  } catch {
    return null
  }
}

let refreshInFlight: Promise<AuthTokens | null> | null = null

/** Single-flight refresh: concurrent 401s (and an initial mount check) share one call. */
export async function refreshSession(): Promise<AuthTokens | null> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      if (!refreshToken) return null
      try {
        const res = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: refreshToken }),
        })
        if (!res.ok) return null
        const tokens = (await res.json()) as AuthTokens
        setTokens(tokens)
        return tokens
      } catch {
        return null
      }
    })().finally(() => {
      refreshInFlight = null
    })
  }
  return refreshInFlight
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  /** Pass a FormData body as-is (skips JSON stringify/content-type). */
  isFormData?: boolean
  query?: Record<string, string | number | boolean | undefined | null>
  /** Internal: prevents infinite refresh retry loops. */
  _isRetry?: boolean
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const url = new URL(`${API_BASE}${path}`, window.location.origin)
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value))
      }
    }
  }
  return url.pathname + url.search
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, isFormData, query, _isRetry } = options

  const headers: Record<string, string> = {}
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`
  if (!isFormData) headers['Content-Type'] = 'application/json'

  const res = await fetch(buildUrl(path, query), {
    method,
    headers,
    body: body === undefined ? undefined : isFormData ? (body as FormData) : JSON.stringify(body),
  })

  if (res.status === 401 && !_isRetry && path !== '/auth/refresh' && path !== '/auth/login') {
    const refreshed = await refreshSession()
    if (refreshed) {
      return apiFetch<T>(path, { ...options, _isRetry: true })
    }
    setTokens(null)
    onUnauthorized?.()
    const errBody = await parseErrorBody(res)
    throw new ApiError(401, extractMessage(errBody, 'Session expired'), errBody)
  }

  if (!res.ok) {
    const errBody = await parseErrorBody(res)
    throw new ApiError(res.status, extractMessage(errBody, `Request failed (${res.status})`), errBody)
  }

  if (res.status === 204) return undefined as T
  const text = await res.text()
  return (text ? JSON.parse(text) : undefined) as T
}
