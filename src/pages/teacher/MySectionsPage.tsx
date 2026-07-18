import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ChevronRight, ClipboardList } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent } from '@/components/ui/card'
import { useMySections } from '@/api/attendance'

export function MySectionsPage() {
  const { t } = useTranslation('teacher')
  const { data: sections, isLoading } = useMySections()

  return (
    <div className="flex flex-col gap-3 p-4">
      <PageHeader title={t('mySections.title')} />

      {isLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : sections && sections.length > 0 ? (
        <div className="flex flex-col gap-2">
          {sections.map((section) => (
            <Link key={section.id} to={`/teach/sections/${section.id}/attendance`}>
              <Card className="transition-colors active:bg-muted">
                <CardContent className="flex items-center gap-3 py-2">
                  <div className="flex-1">
                    <div className="font-medium">
                      {section.class?.name} — {section.name}
                    </div>
                    <div className="text-sm text-muted-foreground">{t('mySections.openAttendance')}</div>
                  </div>
                  <ChevronRight className="size-5 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState icon={ClipboardList} title={t('mySections.empty')} />
      )}
    </div>
  )
}
