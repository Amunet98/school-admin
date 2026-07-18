import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from './client'
import type { CreateNoticeInput, CreateTeacherNoticeInput, Notice } from './types'

// ---- Admin notices ----

function fetchNotices(): Promise<Notice[]> {
  return apiFetch<Notice[]>('/notices')
}

function createNotice(input: CreateNoticeInput): Promise<Notice> {
  return apiFetch<Notice>('/notices', { method: 'POST', body: input })
}

export function useNotices() {
  return useQuery({ queryKey: ['notices'], queryFn: fetchNotices })
}

export function useCreateNotice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createNotice,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notices'] })
    },
  })
}

// ---- Teacher's relevant notices ----

function fetchMyNotices(): Promise<Notice[]> {
  return apiFetch<Notice[]>('/my/notices')
}

function createMyNotice(input: CreateTeacherNoticeInput): Promise<Notice> {
  return apiFetch<Notice>('/my/notices', { method: 'POST', body: input })
}

export function useMyNotices() {
  return useQuery({ queryKey: ['my-notices'], queryFn: fetchMyNotices })
}

export function useCreateMyNotice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createMyNotice,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['my-notices'] })
    },
  })
}
