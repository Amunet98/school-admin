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
    <div className="grid min-h-screen grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      <div className="relative overflow-hidden bg-linear-to-br from-brand to-primary dark:from-brand/40 dark:to-background">
        <div
          aria-hidden
          className="absolute -top-24 -right-24 size-72 rounded-full bg-primary-foreground/10 blur-3xl dark:bg-foreground/5"
        />
        <div
          aria-hidden
          className="absolute -bottom-32 -left-16 size-80 rounded-full bg-primary-foreground/10 blur-3xl dark:bg-foreground/5"
        />
        <div className="relative flex h-full flex-col justify-center gap-5 p-6 py-10 lg:p-16">
          <div className="flex size-14 items-center justify-center rounded-xl bg-primary-foreground/15 text-primary-foreground dark:bg-foreground/10 dark:text-foreground">
            <GraduationCap className="size-8" />
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-primary-foreground dark:text-foreground">
            {tCommon('appName')}
          </h1>
          <p className="max-w-sm text-base leading-relaxed text-primary-foreground/85 dark:text-foreground/80">
            {t('tagline')}
          </p>
          <div className="h-1 w-12 rounded-full bg-brand-amber" />
        </div>
      </div>

      <div className="relative flex flex-col items-center justify-center gap-6 p-4 py-12 lg:py-4">
        <div className="absolute right-4 top-4 flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md">
          <h2 className="text-center text-2xl font-semibold tracking-tight text-balance md:text-3xl">
            {t('welcomeChoose')}
          </h2>

          <div className="mt-8 flex flex-col gap-3.5">
            {ROLE_CARDS.map(({ role, icon: Icon }) => (
              <Link
                key={role}
                to={`/login?role=${role}`}
                className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card className="h-full gap-0 border-border/60 py-0 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md active:translate-y-0">
                  <CardContent className="flex items-center gap-4 p-5">
                    <span className="flex size-13 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Icon className="size-6" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-base font-semibold">{tCommon(`roles.${role}.label`)}</div>
                      <div className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                        {tCommon(`roles.${role}.description`)}
                      </div>
                    </div>
                    <ChevronRight className="size-6 shrink-0 text-muted-foreground" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
