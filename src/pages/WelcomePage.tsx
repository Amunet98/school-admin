import { Link, Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookOpen, ChevronRight, GraduationCap, ShieldCheck, Users, type LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { LanguageToggle } from '@/components/shell/LanguageToggle'
import { ThemeToggle } from '@/components/shell/ThemeToggle'
import { useAuth } from '@/auth/AuthProvider'
import { resolveHome } from '@/lib/role-home'
import type { UserRole } from '@/api/types'

const ROLE_CARDS: { role: UserRole; icon: LucideIcon }[] = [
  { role: 'school_admin', icon: ShieldCheck },
  { role: 'teacher', icon: BookOpen },
  { role: 'guardian', icon: Users },
]

export function WelcomePage() {
  const { t } = useTranslation('auth')
  const { t: tCommon } = useTranslation('common')
  const { isAuthenticated, roles } = useAuth()

  if (isAuthenticated) {
    return <Navigate to={resolveHome(roles ?? [])} replace />
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center justify-between p-4">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <GraduationCap className="size-5" />
          </span>
          <span className="text-base font-semibold">{tCommon('appName')}</span>
        </div>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-12">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold text-balance">{t('welcomeChoose')}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t('tagline')}</p>
        </div>

        <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-3">
          {ROLE_CARDS.map(({ role, icon: Icon }) => (
            <Link key={role} to={`/login?role=${role}`}>
              <Card className="h-full transition-colors duration-200 hover:border-primary/40 hover:bg-muted/50 active:bg-muted">
                <CardContent className="flex items-center gap-3 py-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{tCommon(`roles.${role}.label`)}</div>
                    <div className="text-sm text-muted-foreground">{tCommon(`roles.${role}.description`)}</div>
                  </div>
                  <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
