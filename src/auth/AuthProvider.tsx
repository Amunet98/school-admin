import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { login as loginRequest, verifyOtp as verifyOtpRequest, type LoginInput, type OtpVerifyInput } from '@/api/auth'
import { getRefreshToken, refreshSession, registerUnauthorizedHandler, setTokens } from '@/api/client'
import type { AuthTokens, UserRole } from '@/api/types'
import { queryClient } from '@/lib/query-client'

interface AuthContextValue {
  roles: UserRole[] | null
  isAuthenticated: boolean
  /** True while the initial silent-refresh-on-load check is running. */
  isBootstrapping: boolean
  login: (input: LoginInput) => Promise<void>
  loginWithOtp: (input: OtpVerifyInput) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [roles, setRoles] = useState<UserRole[] | null>(null)
  const [isBootstrapping, setIsBootstrapping] = useState(true)

  const logout = useCallback(() => {
    setTokens(null)
    setRoles(null)
    queryClient.clear()
  }, [])

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setRoles(null)
      queryClient.clear()
    })
  }, [])

  useEffect(() => {
    // Access token lives in memory only, so a page reload needs a silent refresh
    // (using the persisted refresh token) to restore the session.
    let cancelled = false
    async function bootstrap() {
      if (getRefreshToken()) {
        const tokens = await refreshSession()
        if (!cancelled && tokens) {
          setRoles(tokens.roles)
        }
      }
      if (!cancelled) setIsBootstrapping(false)
    }
    void bootstrap()
    return () => {
      cancelled = true
    }
  }, [])

  const applyTokens = useCallback((tokens: AuthTokens) => {
    setTokens(tokens)
    setRoles(tokens.roles)
  }, [])

  const login = useCallback(
    async (input: LoginInput) => {
      applyTokens(await loginRequest(input))
    },
    [applyTokens]
  )

  const loginWithOtp = useCallback(
    async (input: OtpVerifyInput) => {
      applyTokens(await verifyOtpRequest(input))
    },
    [applyTokens]
  )

  const value: AuthContextValue = {
    roles,
    isAuthenticated: roles !== null,
    isBootstrapping,
    login,
    loginWithOtp,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
