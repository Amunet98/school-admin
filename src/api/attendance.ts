import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from './client'
import type { AttendanceRoster, MarkAttendanceInput, Section } from './types'

// ---- Teacher's own sections ----

function fetchMySections(): Promise<Section[]> {
  return apiFetch<Section[]>('/my/sections')
}

export function useMySections() {
  return useQuery({ queryKey: ['my-sections'], queryFn: fetchMySections })
}

// ---- Roster for a date ----

function fetchRoster(sectionId: string, date: string): Promise<AttendanceRoster> {
  return apiFetch<AttendanceRoster>(`/sections/${sectionId}/students`, { query: { date } })
}

export function useAttendanceRoster(sectionId: string | undefined, date: string) {
  return useQuery({
    queryKey: ['attendance-roster', sectionId, date],
    queryFn: () => fetchRoster(sectionId as string, date),
    enabled: !!sectionId && !!date,
  })
}

// ---- Mark attendance (idempotent upsert) ----

function markAttendance(sectionId: string, input: MarkAttendanceInput): Promise<AttendanceRoster> {
  return apiFetch<AttendanceRoster>(`/sections/${sectionId}/attendance`, { method: 'POST', body: input })
}

export function useMarkAttendance(sectionId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: MarkAttendanceInput) => markAttendance(sectionId as string, input),
    onSuccess: (data) => {
      queryClient.setQueryData(['attendance-roster', sectionId, data.date], data)
    },
  })
}
