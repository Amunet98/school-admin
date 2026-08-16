import { useTranslation } from 'react-i18next'
import { Megaphone, MessageSquareText } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useGuardianNotices } from '@/api/guardian'
import type { Notice } from '@/api/types'
import { adToBsShort } from '@/lib/bs-date'

function sourceLabel(notice: Notice, t: (key: string) => string): string {
  if (notice.audience === 'school') return t('notices.audience.school')
  if (notice.audience === 'class') return notice.class?.name ?? t('notices.audience.class')
  return notice.section ? `${notice.section.class?.name} — ${notice.section.name}` : t('notices.audience.section')
}

export function NoticesPage() {
  const { t, i18n } = useTranslation('guardian')
  const { data: notices, isLoading } = useGuardianNotices()
  const locale = i18n.language === 'en' ? 'en' : 'ne'

  return (
    <div className="flex flex-col gap-3 p-4">
      <PageHeader title={t('notices.title')} />

      {isLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : notices && notices.length > 0 ? (
        <div className="flex flex-col gap-3">
          {notices.map((notice) => (
            <Card key={notice.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <CardTitle className="text-base">{notice.title}</CardTitle>
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                  <Badge variant="secondary">{sourceLabel(notice, t)}</Badge>
                  {notice.sendSms && (
                    <Badge variant="outline" className="gap-1">
                      <MessageSquareText className="size-3" />
                      {t('notices.smsBadge')}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-1.5">
                <p className="text-sm whitespace-pre-wrap">{notice.body}</p>
                <p className="text-xs text-muted-foreground">
                  {adToBsShort(notice.createdAt.slice(0, 10), locale)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState icon={Megaphone} title={t('notices.empty')} />
      )}
    </div>
  )
}
