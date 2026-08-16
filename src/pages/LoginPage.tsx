import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { LanguageToggle } from '@/components/shell/LanguageToggle'
import { ThemeToggle } from '@/components/shell/ThemeToggle'
import { useAuth } from '@/auth/AuthProvider'
import { ApiError } from '@/api/client'
import { requestOtp } from '@/api/auth'
import { resolveHome } from '@/lib/role-home'
import type { UserRole } from '@/api/types'

const KNOWN_ROLES: UserRole[] = ['school_admin', 'teacher', 'guardian']

// The shared Input/Button defaults are sized for dense admin tables — too
// small on this spacious, low-field-count front door. Scale up locally
// here rather than in the shared components, which stay compact for lists.
const FIELD_CLASS = 'h-12 text-base'
const SUBMIT_CLASS = 'mt-2 h-12 w-full text-base font-medium'

/** Shared between the password and OTP forms: 401 = bad credentials/code, 403 = right account, wrong role. */
function describeAuthError(
  err: unknown,
  t: TFunction<'auth'>,
  tCommon: TFunction<'common'>,
  intendedRole: UserRole | null,
  invalidCredentialsKey: string
): string {
  if (err instanceof ApiError && err.statusCode === 403 && intendedRole) {
    return t('roleMismatch', { role: tCommon(`roles.${intendedRole}.label`) })
  }
  if (err instanceof ApiError && err.statusCode === 401) {
    return t(invalidCredentialsKey)
  }
  return t('genericError')
}

function PasswordLoginForm({ intendedRole }: { intendedRole: UserRole | null }) {
  const { t } = useTranslation('auth')
  const { t: tCommon } = useTranslation('common')
  const { login } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)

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

  async function onSubmit(values: z.infer<typeof schema>) {
    setServerError(null)
    try {
      await login({ ...values, role: intendedRole ?? undefined })
    } catch (err) {
      setServerError(describeAuthError(err, t, tCommon, intendedRole, 'invalidCredentials'))
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={(e) => void form.handleSubmit(onSubmit)(e)} className="flex flex-col gap-5">
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm">{t('phone')}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder={t('phonePlaceholder')}
                  className={FIELD_CLASS}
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
              <FormLabel className="text-sm">{t('password')}</FormLabel>
              <FormControl>
                <Input {...field} type="password" autoComplete="current-password" className={FIELD_CLASS} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {serverError ? <p className="text-sm text-destructive">{serverError}</p> : null}
        <Button type="submit" disabled={form.formState.isSubmitting} className={SUBMIT_CLASS}>
          {form.formState.isSubmitting ? t('loggingIn') : t('submit')}
        </Button>
      </form>
    </Form>
  )
}

function OtpLoginForm({ intendedRole }: { intendedRole: UserRole | null }) {
  const { t } = useTranslation('auth')
  const { t: tCommon } = useTranslation('common')
  const { loginWithOtp } = useAuth()
  const [step, setStep] = useState<'phone' | 'code'>('phone')
  const [phone, setPhone] = useState('')
  const [requesting, setRequesting] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)

  const phoneSchema = useMemo(
    () =>
      z.object({
        phone: z
          .string()
          .min(1, tCommon('validation.required'))
          .regex(/^\d{10}$/, tCommon('validation.invalidPhone')),
      }),
    [tCommon]
  )
  const codeSchema = useMemo(
    () =>
      z.object({
        code: z.string().regex(/^\d{6}$/, t('otp.invalidCodeFormat')),
      }),
    [t]
  )

  const phoneForm = useForm<z.infer<typeof phoneSchema>>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: '' },
  })
  const codeForm = useForm<z.infer<typeof codeSchema>>({
    resolver: zodResolver(codeSchema),
    defaultValues: { code: '' },
  })

  async function onRequestCode(values: z.infer<typeof phoneSchema>) {
    setServerError(null)
    setRequesting(true)
    try {
      await requestOtp({ phone: values.phone })
      setPhone(values.phone)
      setNotice(t('otp.codeSentNotice'))
      setStep('code')
    } catch {
      setServerError(t('genericError'))
    } finally {
      setRequesting(false)
    }
  }

  async function onVerifyCode(values: z.infer<typeof codeSchema>) {
    setServerError(null)
    setVerifying(true)
    try {
      await loginWithOtp({ phone, code: values.code, role: intendedRole ?? undefined })
    } catch (err) {
      setServerError(describeAuthError(err, t, tCommon, intendedRole, 'otp.invalidCode'))
    } finally {
      setVerifying(false)
    }
  }

  function backToPhone() {
    setStep('phone')
    setNotice(null)
    setServerError(null)
    codeForm.reset()
  }

  if (step === 'phone') {
    return (
      <Form {...phoneForm}>
        <form
          onSubmit={(e) => void phoneForm.handleSubmit(onRequestCode)(e)}
          className="flex flex-col gap-5"
        >
          <FormField
            control={phoneForm.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm">{t('phone')}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder={t('phonePlaceholder')}
                    className={FIELD_CLASS}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {serverError ? <p className="text-sm text-destructive">{serverError}</p> : null}
          <Button type="submit" disabled={requesting} className={SUBMIT_CLASS}>
            {requesting ? t('otp.sending') : t('otp.sendCode')}
          </Button>
        </form>
      </Form>
    )
  }

  return (
    <Form {...codeForm}>
      <form onSubmit={(e) => void codeForm.handleSubmit(onVerifyCode)(e)} className="flex flex-col gap-5">
        {notice ? <p className="text-sm text-muted-foreground">{notice}</p> : null}
        <FormField
          control={codeForm.control}
          name="code"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm">{t('otp.code')}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  className={`${FIELD_CLASS} tracking-[0.3em]`}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {serverError ? <p className="text-sm text-destructive">{serverError}</p> : null}
        <Button type="submit" disabled={verifying} className={SUBMIT_CLASS}>
          {verifying ? t('otp.verifying') : t('otp.verify')}
        </Button>
        <button
          type="button"
          onClick={backToPhone}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          {t('otp.changeNumber')}
        </button>
      </form>
    </Form>
  )
}

export function LoginPage() {
  const { t } = useTranslation('auth')
  const { t: tCommon } = useTranslation('common')
  const { isAuthenticated, roles } = useAuth()
  const [searchParams] = useSearchParams()
  const roleParam = searchParams.get('role')
  const intendedRole = KNOWN_ROLES.includes(roleParam as UserRole) ? (roleParam as UserRole) : null

  if (isAuthenticated) {
    return <Navigate to={resolveHome(roles ?? [], intendedRole)} replace />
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

      <div className="relative flex flex-col items-center justify-center gap-4 p-4 py-12 lg:py-4">
        <div className="absolute right-4 top-4 flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      <Card className="w-full max-w-md [--card-spacing:--spacing(7)]">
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
          <CardTitle className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">
            {intendedRole ? t('signInAs', { role: tCommon(`roles.${intendedRole}.label`) }) : t('title')}
          </CardTitle>
          <CardDescription className="text-base">
            {intendedRole ? t('subtitleForRole') : t('subtitle')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {intendedRole === 'guardian' ? (
            <Tabs defaultValue="otp">
              <TabsList className="mb-5 h-11 w-full">
                <TabsTrigger value="otp" className="flex-1 text-sm">
                  {t('otp.tabOtp')}
                </TabsTrigger>
                <TabsTrigger value="password" className="flex-1 text-sm">
                  {t('otp.tabPassword')}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="otp">
                <OtpLoginForm intendedRole={intendedRole} />
              </TabsContent>
              <TabsContent value="password">
                <PasswordLoginForm intendedRole={intendedRole} />
              </TabsContent>
            </Tabs>
          ) : (
            <PasswordLoginForm intendedRole={intendedRole} />
          )}
        </CardContent>
      </Card>
      </div>
    </div>
  )
}
