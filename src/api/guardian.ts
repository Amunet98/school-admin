import { useQuery } from '@tanstack/react-query'
import { apiFetch } from './client'
import type { ChildAttendanceRecord, ChildSummary, Notice } from './types'

// ---- My children ----

function fetchMyChildren(): Promise<ChildSummary[]> {
  return apiFetch<ChildSummary[]>('/my/children')
}

export function useMyChildren() {
  return useQuery({ queryKey: ['my-children'], queryFn: fetchMyChildren })
}

// ---- A child's attendance for a month ----

function fetchChildAttendance(studentId: string, month: string): Promise<ChildAttendanceRecord[]> {
  return apiFetch<ChildAttendanceRecord[]>(`/children/${studentId}/attendance`, { query: { month } })
}

export function useChildAttendance(studentId: string | undefined, month: string) {
  return useQuery({
    queryKey: ['child-attendance', studentId, month],
    queryFn: () => fetchChildAttendance(studentId as string, month),
    enabled: !!studentId && !!month,
  })
}

// ---- Notices relevant to any of my children ----

function fetchGuardianNotices(): Promise<Notice[]> {
  return apiFetch<Notice[]>('/children/notices')
}

export function useGuardianNotices() {
  return useQuery({ queryKey: ['guardian-notices'], queryFn: fetchGuardianNotices })
}
