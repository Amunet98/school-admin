import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { ChevronLeft, ChevronRight, ClipboardList } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/EmptyState'
import { PageHeader } from '@/components/PageHeader'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { useChildAttendance, useMyChildren } from '@/api/guardian'
import { todayAdString } from '@/lib/bs-date'
import type { AttendanceStatus } from '@/api/types'

function currentMonthString(): string {
  return todayAdString().slice(0, 7)
}

function shiftMonth(month: string, delta: number): string {
  const [yearStr, monthStr] = month.split('-')
  const date = new Date(Date.UTC(Number(yearStr), Number(monthStr) - 1 + delta, 1))
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
}

const STATUS_STYLES: Record<AttendanceStatus, string> = {
  present: 'border-success/40 bg-success/10 text-success dark:bg-success/15',
  absent: 'border-destructive/40 bg-destructive/10 text-destructive dark:bg-destructive/15',
  late: 'border-warning/40 bg-warning/10 text-warning dark:bg-warning/15',
  leave: 'border-info/40 bg-info/10 text-info dark:bg-info/15',
}

export function ChildAttendancePage() {
  const { t } = useTranslation('guardian')
  const { id } = useParams<{ id: string }>()
  const [month, setMonth] = useState(currentMonthString())

  const { data: children } = useMyChildren()
  const child = children?.find((c) => c.student_id === id)
  const attendance = useChildAttendance(id, month)

  const isCurrentMonth = month >= currentMonthString()

  return (
    <div className="flex flex-col gap-3 p-4">
      <PageHeader
        title={t('attendance.title')}
        description={child?.full_name}
        backTo="/guardian/children"
      />

      <div className="flex items-center justify-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={t('attendance.previousMonth')}
          onClick={() => setMonth((m) => shiftMonth(m, -1))}
        >
          <ChevronLeft className="size-4" />
        </Button>
        <span className="min-w-32 text-center text-sm font-medium">{month}</span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={t('attendance.nextMonth')}
          disabled={isCurrentMonth}
          onClick={() => setMonth((m) => shiftMonth(m, 1))}
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>

      {attendance.isLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : attendance.data && attendance.data.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {attendance.data.map((record) => (
            <li
              key={record.date}
              className={cn(
                'flex items-center justify-between rounded-lg border p-3',
                STATUS_STYLES[record.status]
              )}
            >
              <span className="font-medium text-foreground">{record.date_bs}</span>
              <span className="rounded-full bg-background/70 px-2.5 py-1 text-xs font-semibold uppercase">
                {t(`attendance.${record.status}`)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={ClipboardList} title={t('attendance.empty')} />
      )}
    </div>
  )
}
