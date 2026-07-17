import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { useAcademicYears, useSections } from '@/api/academics'
import { useStudents, usePromoteStudents } from '@/api/students'
import { ApiError } from '@/api/client'
import type { PromoteResult } from '@/api/types'

const NONE = '__none__'

export function PromotePage() {
  const { t } = useTranslation('admin')
  const { t: tCommon } = useTranslation('common')
  const { data: academicYears } = useAcademicYears()
  const { data: sections } = useSections()
  const [fromSectionId, setFromSectionId] = useState(NONE)
  const [toAcademicYearId, setToAcademicYearId] = useState(NONE)
  const [toSectionId, setToSectionId] = useState(NONE)
  const [result, setResult] = useState<PromoteResult | null>(null)

  const { data: rosterStudents, isLoading: rosterLoading } = useStudents(
    fromSectionId === NONE ? undefined : fromSectionId
  )
  const promote = usePromoteStudents()

  const activeRoster = useMemo(
    () =>
      (rosterStudents ?? []).filter((s) =>
        s.enrollments.some((e) => e.sectionId === fromSectionId && e.status === 'active')
      ),
    [rosterStudents, fromSectionId]
  )

  async function handleConfirm() {
    if (fromSectionId === NONE || toAcademicYearId === NONE || toSectionId === NONE) return
    try {
      const res = await promote.mutateAsync({
        from_section_id: Number(fromSectionId),
        to_academic_year_id: Number(toAcademicYearId),
        to_section_id: Number(toSectionId),
      })
      setResult(res)
      toast.success(tCommon('status.success'))
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : tCommon('status.error'))
    }
  }

  const canConfirm = fromSectionId !== NONE && toAcademicYearId !== NONE && toSectionId !== NONE

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">{t('promote.title')}</h1>
      <p className="text-sm text-muted-foreground">{t('promote.description')}</p>

      <div className="grid gap-3 sm:max-w-2xl sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-sm font-medium">{t('promote.fromSection')}</label>
          <Select
            value={fromSectionId}
            onValueChange={(v) => {
              setFromSectionId(v)
              setResult(null)
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>—</SelectItem>
              {sections?.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.class?.name} — {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">{t('promote.toAcademicYear')}</label>
          <Select value={toAcademicYearId} onValueChange={setToAcademicYearId}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>—</SelectItem>
              {academicYears?.map((y) => (
                <SelectItem key={y.id} value={y.id}>
                  {y.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">{t('promote.toSection')}</label>
          <Select value={toSectionId} onValueChange={setToSectionId}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>—</SelectItem>
              {sections?.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.class?.name} — {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {fromSectionId === NONE ? (
        <p className="text-sm text-muted-foreground">{t('promote.selectSectionFirst')}</p>
      ) : rosterLoading ? (
        <p className="text-sm text-muted-foreground">{tCommon('status.loading')}</p>
      ) : (
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium">{t('promote.previewRoster', { count: activeRoster.length })}</h2>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{tCommon('labels.name')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeRoster.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>{s.fullName}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <Button type="button" onClick={() => void handleConfirm()} disabled={!canConfirm || promote.isPending} className="w-fit">
        {promote.isPending ? t('promote.promoting') : t('promote.confirmButton')}
      </Button>

      {result ? (
        <div className="flex flex-col gap-2">
          <h2 className="text-base font-semibold">{t('promote.resultTitle')}</h2>
          <p className="text-sm">{t('promote.promoted', { count: result.promoted })}</p>
          {result.skipped.length > 0 ? (
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-medium">{t('promote.skippedTitle')}</h3>
              <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                {result.skipped.map((s) => (
                  <li key={s.student_id}>
                    {s.student_id} — <Badge variant="outline">{t('promote.skippedReason')}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
