import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ChevronRight, Users } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent } from '@/components/ui/card'
import { useMyChildren } from '@/api/guardian'

export function MyChildrenPage() {
  const { t } = useTranslation('guardian')
  const { data: children, isLoading } = useMyChildren()

  return (
    <div className="flex flex-col gap-3 p-4">
      <PageHeader title={t('myChildren.title')} />

      {isLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : children && children.length > 0 ? (
        <div className="flex flex-col gap-2">
          {children.map((child) => (
            <Link key={child.student_id} to={`/guardian/children/${child.student_id}/attendance`}>
              <Card className="transition-colors active:bg-muted">
                <CardContent className="flex items-center gap-3 py-2">
                  <div className="flex-1">
                    <div className="font-medium">{child.full_name}</div>
                    <div className="text-sm text-muted-foreground">
                      {child.current_enrollment
                        ? `${child.current_enrollment.class} — ${child.current_enrollment.section}`
                        : t('myChildren.notEnrolled')}
                    </div>
                  </div>
                  <ChevronRight className="size-5 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState icon={Users} title={t('myChildren.empty')} />
      )}
    </div>
  )
}
