import { useTranslation } from 'react-i18next'
import { GraduationCap, LogOut, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LanguageToggle } from './LanguageToggle'
import { ThemeToggle } from './ThemeToggle'
import { RoleSwitcher } from './RoleSwitcher'
import { useAuth } from '@/auth/AuthProvider'

interface HeaderProps {
  onMenuClick?: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
  const { t } = useTranslation('common')
  const { logout } = useAuth()

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      {onMenuClick ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={t('menu')}
          onClick={onMenuClick}
        >
          <Menu className="size-5" />
        </Button>
      ) : null}
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <GraduationCap className="size-5" />
      </span>
      <span className="truncate text-base font-semibold">{t('appName')}</span>
      <div className="ml-auto flex items-center gap-2">
        <RoleSwitcher />
        <LanguageToggle />
        <ThemeToggle />
        <Button type="button" variant="ghost" size="icon" aria-label={t('logout')} onClick={logout}>
          <LogOut className="size-5" />
        </Button>
      </div>
    </header>
  )
}
