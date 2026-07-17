import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { useAttendanceRoster, useMarkAttendance } from '@/api/attendance'
import { ApiError } from '@/api/client'
import { adToBsShort, todayAdString } from '@/lib/bs-date'
import type { AttendanceStatus } from '@/api/types'

const CYCLE: AttendanceStatus[] = ['present', 'absent', 'late', 'leave']

function nextStatus(current: AttendanceStatus): AttendanceStatus {
  const idx = CYCLE.indexOf(current)
  return CYCLE[(idx + 1) % CYCLE.length] ?? 'present'
}

const STATUS_STYLES: Record<AttendanceStatus, string> = {
  present: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
  absent: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-950 dark:text-red-300 dark:border-red-800',
  late: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800',
  leave: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800',
}

export function AttendancePage() {
  const { t } = useTranslation('teacher')
  const { i18n } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const [date, setDate] = useState(todayAdString())
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>({})

  const roster = useAttendanceRoster(id, date)
  const markAttendance = useMarkAttendance(id)

  useEffect(() => {
    if (roster.data) {
      const map: Record<string, AttendanceStatus> = {}
      roster.data.students.forEach((s) => {
        map[s.enrollment_id] = s.status ?? 'present'
      })
      setStatuses(map)
    }
  }, [roster.data])

  const absentCount = useMemo(() => Object.values(statuses).filter((s) => s === 'absent').length, [statuses])
  const isPastDate = date < todayAdString()

  function cycle(enrollmentId: string) {
    setStatuses((prev) => ({ ...prev, [enrollmentId]: nextStatus(prev[enrollmentId] ?? 'present') }))
  }

  function markAllPresent() {
    setStatuses((prev) => {
      const next: Record<string, AttendanceStatus> = {}
      Object.keys(prev).forEach((k) => (next[k] = 'present'))
      return next
    })
  }

  function handleSubmit() {
    const records = Object.entries(statuses).map(([enrollment_id, status]) => ({
      enrollment_id: Number(enrollment_id),
      status,
    }))
    if (records.length === 0) return

    markAttendance.mutate(
      { date, records },
      {
        onSuccess: () => {
          toast.success(t('attendance.submitSuccess'))
        },
        onError: (err) => {
          toast.error(err instanceof ApiError ? err.message : t('attendance.submitError'))
          // Roll back to the last known-good server state.
          if (roster.data) {
            const map: Record<string, AttendanceStatus> = {}
            roster.data.students.forEach((s) => {
              map[s.enrollment_id] = s.status ?? 'present'
            })
            setStatuses(map)
          }
        },
      }
    )
  }

  const bsLabel = adToBsShort(date, i18n.resolvedLanguage === 'en' ? 'en' : 'ne')

  return (
    <div className="flex flex-col gap-3 p-4 pb-24">
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="icon">
          <Link to="/teach/sections">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <h1 className="text-xl font-semibold">{t('attendance.title')}</h1>
      </div>

      <div className="flex items-center gap-2">
        <Input
          type="date"
          value={date}
          max={todayAdString()}
          onChange={(e) => setDate(e.target.value)}
          className="w-auto"
        />
        <span className="text-sm text-muted-foreground">{bsLabel}</span>
      </div>

      {isPastDate ? (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          {t('attendance.editingPastDate')}
        </p>
      ) : null}

      {roster.isLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : roster.data && roster.data.students.length > 0 ? (
        <>
          <div className="flex items-center justify-between">
            <Button type="button" variant="outline" size="sm" onClick={markAllPresent}>
              {t('attendance.markAllPresent')}
            </Button>
          </div>
          <ul className="flex flex-col gap-2">
            {roster.data.students.map((student) => {
              const status = statuses[student.enrollment_id] ?? 'present'
              return (
                <li key={student.enrollment_id}>
                  <button
                    type="button"
                    onClick={() => cycle(student.enrollment_id)}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors',
                      STATUS_STYLES[status]
                    )}
                  >
                    <span className="flex items-baseline gap-2">
                      {student.roll_no !== null ? (
                        <span className="text-xs opacity-70">
                          {t('attendance.rollNo')} {student.roll_no}
                        </span>
                      ) : null}
                      <span className="font-medium">{student.full_name}</span>
                    </span>
                    <span className="rounded-full bg-white/60 px-2.5 py-1 text-xs font-semibold uppercase dark:bg-black/20">
                      {t(`attendance.${status}`)}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{t('attendance.noStudents')}</p>
      )}

      {roster.data && roster.data.students.length > 0 ? (
        <div className="fixed inset-x-0 bottom-14 z-10 flex items-center justify-between gap-3 border-t bg-background px-4 py-3">
          <span className="text-sm font-medium">
            {absentCount > 0
              ? t('attendance.absentCount', { count: absentCount })
              : t('attendance.allPresent')}
          </span>
          <Button type="button" onClick={handleSubmit} disabled={markAttendance.isPending}>
            {markAttendance.isPending ? t('attendance.submitting') : t('attendance.submitButton')}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
