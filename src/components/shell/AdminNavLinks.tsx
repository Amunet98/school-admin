import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CalendarRange, GraduationCap, LayoutList, Megaphone, Upload, UserCog, Users } from 'lucide-react'
import { cn } from '@/lib/utils'

const items = [
  { to: '/admin/academic-years', icon: CalendarRange, key: 'academicYears' },
  { to: '/admin/classes', icon: LayoutList, key: 'classes' },
  { to: '/admin/teachers', icon: UserCog, key: 'teachers' },
  { to: '/admin/students', icon: Users, key: 'students' },
  { to: '/admin/import', icon: Upload, key: 'import' },
  { to: '/admin/promote', icon: GraduationCap, key: 'promote' },
  { to: '/admin/notices', icon: Megaphone, key: 'notices' },
] as const

export function AdminNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation('nav')

  return (
    <nav className="flex flex-col gap-1 p-2">
      {items.map(({ to, icon: Icon, key }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'relative flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-200',
              isActive
                ? 'bg-primary/10 text-primary before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-full before:bg-primary'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )
          }
        >
          <Icon className="size-4 shrink-0" />
          <span className="truncate">{t(`admin.${key}`)}</span>
        </NavLink>
      ))}
    </nav>
  )
}
