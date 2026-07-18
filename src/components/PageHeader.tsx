import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

interface PageHeaderProps {
  title: ReactNode
  description?: ReactNode
  backTo?: string
  action?: ReactNode
}

export function PageHeader({ title, description, backTo, action }: PageHeaderProps) {
  const { t } = useTranslation('common')

  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-2">
        {backTo ? (
          <Button asChild variant="ghost" size="icon" aria-label={t('actions.back')}>
            <Link to={backTo}>
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
        ) : null}
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight font-semibold">{title}</h1>
          {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
        </div>
      </div>
      {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
    </div>
  )
}
