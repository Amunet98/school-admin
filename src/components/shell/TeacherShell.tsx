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
      <main className="min-w-0 flex-1 pb-20">
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-20 flex h-16 items-stretch border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <NavLink
          to="/teach/sections"
          className={({ isActive }) =>
            cn(
              'group flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors duration-200',
              isActive ? 'text-primary' : 'text-muted-foreground'
            )
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={cn(
                  'flex h-7 items-center justify-center rounded-full px-4 transition-colors duration-200',
                  isActive && 'bg-primary/12 text-primary'
                )}
              >
                <ClipboardList className="size-5" />
              </span>
              {t('teacher.mySections')}
            </>
          )}
        </NavLink>
        <NavLink
          to="/teach/notices"
          className={({ isActive }) =>
            cn(
              'group flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors duration-200',
              isActive ? 'text-primary' : 'text-muted-foreground'
            )
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={cn(
                  'flex h-7 items-center justify-center rounded-full px-4 transition-colors duration-200',
                  isActive && 'bg-primary/12 text-primary'
                )}
              >
                <Megaphone className="size-5" />
              </span>
              {t('teacher.notices')}
            </>
          )}
        </NavLink>
      </nav>
    </div>
  )
}
