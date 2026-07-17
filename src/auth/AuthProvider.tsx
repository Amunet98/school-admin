import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { login as loginRequest, type LoginInput } from '@/api/auth'
import { getRefreshToken, refreshSession, registerUnauthorizedHandler, setTokens } from '@/api/client'
import type { UserRole } from '@/api/types'
import { queryClient } from '@/lib/query-client'

interface AuthContextValue {
  roles: UserRole[] | null
  isAuthenticated: boolean
  /** True while the initial silent-refresh-on-load check is running. */
  isBootstrapping: boolean
  login: (input: LoginInput) => Promise<void>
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

  const login = useCallback(async (input: LoginInput) => {
    const tokens = await loginRequest(input)
    setTokens(tokens)
    setRoles(tokens.roles)
  }, [])

  const value: AuthContextValue = {
    roles,
    isAuthenticated: roles !== null,
    isBootstrapping,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
