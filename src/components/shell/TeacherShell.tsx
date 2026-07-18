import { Outlet, NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ClipboardList, Megaphone } from 'lucide-react'
import { Header } from './Header'
import { cn } from '@/lib/utils'

export function TeacherShell() {
  const { t } = useTranslation('nav')

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="min-w-0 flex-1 pb-16">
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-20 flex h-14 items-stretch border-t bg-background">
        <NavLink
          to="/teach/sections"
          className={({ isActive }) =>
            cn(
              'flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium',
              isActive ? 'text-primary' : 'text-muted-foreground'
            )
          }
        >
          <ClipboardList className="size-5" />
          {t('teacher.mySections')}
        </NavLink>
        <NavLink
          to="/teach/notices"
          className={({ isActive }) =>
            cn(
              'flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium',
              isActive ? 'text-primary' : 'text-muted-foreground'
            )
          }
        >
          <Megaphone className="size-5" />
          {t('teacher.notices')}
        </NavLink>
      </nav>
    </div>
  )
}
