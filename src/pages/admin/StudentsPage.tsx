import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Plus, Search, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useSections } from '@/api/academics'
import { useStudents } from '@/api/students'
import type { Section } from '@/api/types'
import { StudentFormDialog } from './StudentFormDialog'

const ALL_SECTIONS = '__all__'

export function StudentsPage() {
  const { t } = useTranslation('admin')
  const [search, setSearch] = useState('')
  const [sectionId, setSectionId] = useState(ALL_SECTIONS)
  const { data: sections } = useSections()
  const { data: students, isLoading } = useStudents(sectionId === ALL_SECTIONS ? undefined : sectionId)

  const filtered = useMemo(() => {
    if (!students) return []
    const q = search.trim().toLowerCase()
    if (!q) return students
    return students.filter((s) => s.fullName.toLowerCase().includes(q))
  }, [students, search])

  // Enrollment.section (as nested in the students response) doesn't include the `class`
  // relation — only GET /sections does — so resolve class names from the sections list.
  const sectionsById = useMemo(() => {
    const map = new Map<string, Section>()
    sections?.forEach((s) => map.set(s.id, s))
    return map
  }, [sections])

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={t('students.title')}
        action={
          <StudentFormDialog
            mode="create"
            trigger={
              <Button type="button">
                <Plus className="size-4" />
                {t('students.createButton')}
              </Button>
            }
          />
        }
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('students.searchPlaceholder')}
            className="pl-8"
          />
        </div>
        <Select value={sectionId} onValueChange={setSectionId}>
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue placeholder={t('students.filterBySection')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_SECTIONS}>{t('students.allSections')}</SelectItem>
            {sections?.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.class?.name} — {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : filtered.length > 0 ? (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('students.table.name')}</TableHead>
                <TableHead>{t('students.table.section')}</TableHead>
                <TableHead>{t('students.table.rollNo')}</TableHead>
                <TableHead>{t('students.table.guardian')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((student) => {
                const activeEnrollment = student.enrollments.find((e) => e.status === 'active')
                const activeSection = activeEnrollment ? sectionsById.get(activeEnrollment.sectionId) : undefined
                const primaryGuardian =
                  student.guardians.find((g) => g.isPrimary)?.guardian ?? student.guardians[0]?.guardian
                return (
                  <TableRow key={student.id} className="cursor-pointer">
                    <TableCell className="font-medium">
                      <Link to={`/admin/students/${student.id}`} className="hover:underline">
                        {student.fullName}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {activeSection ? `${activeSection.class?.name ?? ''} ${activeSection.name}` : '—'}
                    </TableCell>
                    <TableCell>{activeEnrollment?.rollNo ?? '—'}</TableCell>
                    <TableCell>{primaryGuardian ? `${primaryGuardian.fullName} (${primaryGuardian.phone})` : '—'}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title={t('students.empty')}
          action={
            <StudentFormDialog
              mode="create"
              trigger={
                <Button type="button" variant="outline">
                  <Plus className="size-4" />
                  {t('students.createButton')}
                </Button>
              }
            />
          }
        />
      )}
    </div>
  )
}
