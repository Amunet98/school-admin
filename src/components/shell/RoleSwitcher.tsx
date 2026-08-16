import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookOpen, Check, Repeat, ShieldCheck, Users, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/auth/AuthProvider'
import { ROLE_HOME } from '@/lib/role-home'
import type { UserRole } from '@/api/types'

const SWITCHABLE_ROLES: { role: UserRole; icon: LucideIcon; pathPrefix: string }[] = [
  { role: 'school_admin', icon: ShieldCheck, pathPrefix: '/admin' },
  { role: 'teacher', icon: BookOpen, pathPrefix: '/teach' },
  { role: 'guardian', icon: Users, pathPrefix: '/guardian' },
]

/** Only renders for accounts holding more than one switchable role (e.g. teacher + guardian). */
export function RoleSwitcher() {
  const { t } = useTranslation('common')
  const { roles } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const available = SWITCHABLE_ROLES.filter((r) => roles?.includes(r.role))
  if (available.length < 2) return null

  const current = available.find((r) => location.pathname.startsWith(r.pathPrefix))

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon" aria-label={t('switchView')}>
          <Repeat className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t('switchView')}</DropdownMenuLabel>
        {available.map(({ role, icon: Icon }) => (
          <DropdownMenuItem key={role} onClick={() => navigate(ROLE_HOME[role])}>
            <Icon className="size-4" />
            {t(`roles.${role}.label`)}
            {current?.role === role ? <Check className="ml-auto size-4" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
