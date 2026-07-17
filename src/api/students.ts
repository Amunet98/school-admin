import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from './client'
import type {
  CreateStudentInput,
  ImportResult,
  PromoteInput,
  PromoteResult,
  Student,
  UpdateStudentInput,
} from './types'

// ---- Students CRUD ----

function fetchStudents(sectionId?: string): Promise<Student[]> {
  return apiFetch<Student[]>('/students', { query: { section_id: sectionId } })
}

function fetchStudent(id: string): Promise<Student> {
  return apiFetch<Student>(`/students/${id}`)
}

function createStudent(input: CreateStudentInput): Promise<Student> {
  return apiFetch<Student>('/students', { method: 'POST', body: input })
}

function updateStudent(id: string, input: UpdateStudentInput): Promise<Student> {
  return apiFetch<Student>(`/students/${id}`, { method: 'PATCH', body: input })
}

export function useStudents(sectionId?: string) {
  return useQuery({ queryKey: ['students', sectionId ?? 'all'], queryFn: () => fetchStudents(sectionId) })
}

export function useStudent(id: string | undefined) {
  return useQuery({
    queryKey: ['students', 'detail', id],
    queryFn: () => fetchStudent(id as string),
    enabled: !!id,
  })
}

export function useCreateStudent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createStudent,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['students'] })
    },
  })
}

export function useUpdateStudent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateStudentInput }) => updateStudent(id, input),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['students'] })
      void queryClient.invalidateQueries({ queryKey: ['students', 'detail', variables.id] })
    },
  })
}

// ---- CSV import ----

function importStudents(file: File, academicYearId: string): Promise<ImportResult> {
  const formData = new FormData()
  formData.append('file', file)
  return apiFetch<ImportResult>('/students/import', {
    method: 'POST',
    body: formData,
    isFormData: true,
    query: { academic_year_id: academicYearId },
  })
}

export function useImportStudents() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ file, academicYearId }: { file: File; academicYearId: string }) =>
      importStudents(file, academicYearId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['students'] })
    },
  })
}

// ---- Promote ----

function promoteStudents(input: PromoteInput): Promise<PromoteResult> {
  return apiFetch<PromoteResult>('/enrollments/promote', { method: 'POST', body: input })
}

export function usePromoteStudents() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: promoteStudents,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['students'] })
    },
  })
}
