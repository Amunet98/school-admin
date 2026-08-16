import type { UserRole } from '@/api/types'

// super_admin has no UI in this app yet — falls through to /no-access like an unrecognized role.
export const ROLE_HOME: Record<UserRole, string> = {
  school_admin: '/admin/academic-years',
  teacher: '/teach/sections',
  guardian: '/guardian/children',
  super_admin: '/no-access',
}

/**
 * Picks a landing route for an authenticated account. `preferredRole` (e.g. the
 * role a user picked on the welcome screen before logging in) wins if the
 * account actually holds it; otherwise falls back to admin > teacher > guardian.
 */
export function resolveHome(roles: UserRole[], preferredRole?: UserRole | null): string {
  if (preferredRole && roles.includes(preferredRole)) return ROLE_HOME[preferredRole]
  if (roles.includes('school_admin')) return ROLE_HOME.school_admin
  if (roles.includes('teacher')) return ROLE_HOME.teacher
  if (roles.includes('guardian')) return ROLE_HOME.guardian
  return '/no-access'
}
