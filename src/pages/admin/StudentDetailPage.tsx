import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useStudent } from '@/api/students'
import { StudentFormDialog } from './StudentFormDialog'

export function StudentDetailPage() {
  const { t } = useTranslation('admin')
  const { t: tCommon } = useTranslation('common')
  const { id } = useParams<{ id: string }>()
  const { data: student, isLoading } = useStudent(id)

  if (isLoading || !student) {
    return (
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={student.fullName}
        backTo="/admin/students"
        action={
          <StudentFormDialog
            mode="edit"
            student={student}
            trigger={
              <Button type="button" variant="outline" size="sm">
                <Pencil className="size-3.5" />
                {tCommon('actions.edit')}
              </Button>
            }
          />
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('students.dialog.fullName')}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          <div>
            <div className="text-muted-foreground">{tCommon('labels.dob')}</div>
            <div>{student.dob ? new Date(student.dob).toLocaleDateString() : '—'}</div>
          </div>
          <div>
            <div className="text-muted-foreground">{tCommon('labels.gender')}</div>
            <div>{student.gender ?? '—'}</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('students.detail.guardians')}</CardTitle>
        </CardHeader>
        <CardContent>
          {student.guardians.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {student.guardians.map((link) => (
                <li key={link.guardianId} className="flex items-center gap-2 text-sm">
                  <span className="font-medium">{link.guardian.fullName}</span>
                  <span className="text-muted-foreground">{link.guardian.phone}</span>
                  {link.guardian.relation ? (
                    <span className="text-muted-foreground">({link.guardian.relation})</span>
                  ) : null}
                  {link.isPrimary ? <Badge variant="secondary">{t('students.detail.primary')}</Badge> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{t('students.detail.noGuardians')}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('students.detail.enrollments')}</CardTitle>
        </CardHeader>
        <CardContent>
          {student.enrollments.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {student.enrollments.map((enrollment) => (
                <li key={enrollment.id} className="flex items-center gap-2 text-sm">
                  <span className="font-medium">{enrollment.section.name}</span>
                  <span className="text-muted-foreground">
                    {t('students.dialog.rollNo')}: {enrollment.rollNo ?? '—'}
                  </span>
                  <Badge variant="outline">{enrollment.status}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{t('students.detail.noEnrollments')}</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
