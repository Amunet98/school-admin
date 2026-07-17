import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthProvider'
import type { UserRole } from '@/api/types'

interface RequireRoleProps {
  role: UserRole
  children: ReactNode
}

/** Gates a route subtree to a role. Assumes AuthProvider bootstrapping already resolved. */
export function RequireRole({ role, children }: RequireRoleProps) {
  const { isAuthenticated, roles } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!roles?.includes(role)) {
    return <Navigate to="/no-access" replace />
  }

  return <>{children}</>
}
