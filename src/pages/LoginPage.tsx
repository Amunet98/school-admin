import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { LanguageToggle } from '@/components/shell/LanguageToggle'
import { ThemeToggle } from '@/components/shell/ThemeToggle'
import { useAuth } from '@/auth/AuthProvider'
import { ApiError } from '@/api/client'
import { resolveHome } from '@/lib/role-home'
import type { UserRole } from '@/api/types'

const KNOWN_ROLES: UserRole[] = ['school_admin', 'teacher', 'guardian']

export function LoginPage() {
  const { t } = useTranslation('auth')
  const { t: tCommon } = useTranslation('common')
  const { login, isAuthenticated, roles } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)
  const [searchParams] = useSearchParams()
  const roleParam = searchParams.get('role')
  const intendedRole = KNOWN_ROLES.includes(roleParam as UserRole) ? (roleParam as UserRole) : null

  const schema = useMemo(
    () =>
      z.object({
        phone: z
          .string()
          .min(1, tCommon('validation.required'))
          .regex(/^\d{10}$/, tCommon('validation.invalidPhone')),
        password: z.string().min(6, tCommon('validation.minLength', { count: 6 })),
      }),
    [tCommon]
  )

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { phone: '', password: '' },
  })

  if (isAuthenticated) {
    return <Navigate to={resolveHome(roles ?? [], intendedRole)} replace />
  }

  async function onSubmit(values: z.infer<typeof schema>) {
    setServerError(null)
    try {
      await login(values)
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 401) {
        setServerError(t('invalidCredentials'))
      } else {
        setServerError(t('genericError'))
      }
    }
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
        <div className="relative flex h-full flex-col justify-center gap-4 p-6 py-10 lg:p-16">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary-foreground/15 text-primary-foreground dark:bg-foreground/10 dark:text-foreground">
            <GraduationCap className="size-7" />
          </div>
          <h1 className="text-3xl font-semibold text-primary-foreground dark:text-foreground">
            {tCommon('appName')}
          </h1>
          <p className="max-w-xs text-sm text-primary-foreground/85 dark:text-foreground/80">
            {t('tagline')}
          </p>
          <div className="h-1 w-12 rounded-full bg-brand-amber" />
        </div>
      </div>

      <div className="relative flex flex-col items-center justify-center gap-4 p-4 py-12 lg:py-4">
        <div className="absolute right-4 top-4 flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      <Card className="w-full max-w-sm">
        <CardHeader>
          {intendedRole ? (
            <Link
              to="/welcome"
              className="mb-1 inline-flex w-fit items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" />
              {t('backToRoleSelect')}
            </Link>
          ) : null}
          <CardTitle>
            {intendedRole ? t('signInAs', { role: tCommon(`roles.${intendedRole}.label`) }) : t('title')}
          </CardTitle>
          <CardDescription>{intendedRole ? t('subtitleForRole') : t('subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={(e) => void form.handleSubmit(onSubmit)(e)} className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('phone')}</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        placeholder={t('phonePlaceholder')}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('password')}</FormLabel>
                    <FormControl>
                      <Input {...field} type="password" autoComplete="current-password" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {serverError ? <p className="text-sm text-destructive">{serverError}</p> : null}
              <Button type="submit" disabled={form.formState.isSubmitting} className="mt-2 w-full">
                {form.formState.isSubmitting ? t('loggingIn') : t('submit')}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      </div>
    </div>
  )
}
