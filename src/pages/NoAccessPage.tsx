import { useTranslation } from 'react-i18next'
import { ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/auth/AuthProvider'

export function NoAccessPage() {
  const { t } = useTranslation('nav')
  const { t: tCommon } = useTranslation('common')
  const { logout } = useAuth()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-4 text-center">
      <ShieldAlert className="size-10 text-muted-foreground" />
      <h1 className="text-lg font-semibold">{t('noAccess.title')}</h1>
      <p className="max-w-sm text-sm text-muted-foreground">{t('noAccess.body')}</p>
      <Button type="button" variant="outline" onClick={logout} className="mt-2">
        {tCommon('logout')}
      </Button>
    </div>
  )
}
