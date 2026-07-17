import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from './client'
import type {
  AcademicYear,
  CreateAcademicYearInput,
  CreateClassInput,
  CreateSectionInput,
  CreateTeacherInput,
  SchoolClass,
  Section,
  Teacher,
} from './types'

// ---- Academic years ----

function fetchAcademicYears(): Promise<AcademicYear[]> {
  return apiFetch<AcademicYear[]>('/academic-years')
}

function createAcademicYear(input: CreateAcademicYearInput): Promise<AcademicYear> {
  return apiFetch<AcademicYear>('/academic-years', { method: 'POST', body: input })
}

export function useAcademicYears() {
  return useQuery({ queryKey: ['academic-years'], queryFn: fetchAcademicYears })
}

export function useCreateAcademicYear() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createAcademicYear,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['academic-years'] })
    },
  })
}

// ---- Classes ----

function fetchClasses(): Promise<SchoolClass[]> {
  return apiFetch<SchoolClass[]>('/classes')
}

function createClass(input: CreateClassInput): Promise<SchoolClass> {
  return apiFetch<SchoolClass>('/classes', { method: 'POST', body: input })
}

export function useClasses() {
  return useQuery({ queryKey: ['classes'], queryFn: fetchClasses })
}

export function useCreateClass() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createClass,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['classes'] })
    },
  })
}

// ---- Sections ----

function fetchSections(classId?: string): Promise<Section[]> {
  return apiFetch<Section[]>('/sections', { query: { class_id: classId } })
}

function createSection(input: CreateSectionInput): Promise<Section> {
  return apiFetch<Section>('/sections', { method: 'POST', body: input })
}

export function useSections(classId?: string) {
  return useQuery({ queryKey: ['sections', classId ?? 'all'], queryFn: () => fetchSections(classId) })
}

export function useCreateSection() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createSection,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['sections'] })
    },
  })
}

// ---- Teachers ----

function fetchTeachers(): Promise<Teacher[]> {
  return apiFetch<Teacher[]>('/teachers')
}

function createTeacher(input: CreateTeacherInput): Promise<Teacher> {
  return apiFetch<Teacher>('/teachers', { method: 'POST', body: input })
}

export function useTeachers() {
  return useQuery({ queryKey: ['teachers'], queryFn: fetchTeachers })
}

export function useCreateTeacher() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createTeacher,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['teachers'] })
    },
  })
}
