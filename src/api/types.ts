// Types mirrored from school-backend DTOs/responses (see school-backend/src).
// All IDs are BigInt-as-string on the wire (BigInt.prototype.toJSON patch on the backend).

export type UserRole = 'super_admin' | 'school_admin' | 'teacher' | 'guardian'

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave'

export interface ApiErrorBody {
  statusCode: number
  error: string
  message: string | string[]
}

// ---- Auth ----

export interface AuthTokens {
  access_token: string
  refresh_token: string
  roles: UserRole[]
}

// ---- Academic years ----

export interface AcademicYear {
  id: string
  schoolId: string
  name: string
  startDate: string
  endDate: string
  isCurrent: boolean
}

export interface CreateAcademicYearInput {
  name: string
  start_date: string
  end_date: string
  is_current?: boolean
}

// ---- Classes ----

export interface SchoolClass {
  id: string
  schoolId: string
  name: string
  sortOrder: number
}

export interface CreateClassInput {
  name: string
  sort_order?: number
}

// ---- Teachers ----

export interface Teacher {
  id: string
  schoolId: string
  userId: string | null
  fullName: string
  phone: string | null
  deletedAt: string | null
}

export interface CreateTeacherInput {
  full_name: string
  phone: string
  password?: string
}

// ---- Sections ----

export interface Section {
  id: string
  schoolId: string
  classId: string
  name: string
  classTeacherId: string | null
  class?: SchoolClass
  classTeacher?: Teacher | null
}

export interface CreateSectionInput {
  class_id: number
  name: string
  class_teacher_id?: number
}

// ---- Students ----

export interface Guardian {
  id: string
  schoolId: string
  userId: string | null
  fullName: string
  phone: string
  relation: string | null
}

export interface StudentGuardianLink {
  studentId: string
  guardianId: string
  isPrimary: boolean
  guardian: Guardian
}

export interface Enrollment {
  id: string
  schoolId: string
  studentId: string
  academicYearId: string
  sectionId: string
  rollNo: number | null
  status: string
  deletedAt: string | null
  section: Section
}

export interface Student {
  id: string
  schoolId: string
  fullName: string
  dob: string | null
  gender: string | null
  photoUrl: string | null
  deletedAt: string | null
  guardians: StudentGuardianLink[]
  enrollments: Enrollment[]
}

export interface GuardianInput {
  full_name: string
  phone: string
  relation?: string
  is_primary?: boolean
}

export interface EnrollmentInput {
  academic_year_id: number
  section_id: number
  roll_no?: number
}

export interface CreateStudentInput {
  full_name: string
  dob?: string
  gender?: string
  photo_url?: string
  guardians?: GuardianInput[]
  enrollment?: EnrollmentInput
}

export interface UpdateStudentInput {
  full_name?: string
  dob?: string
  gender?: string
  photo_url?: string
}

// ---- Students import ----

export interface ImportResult {
  created: number
  errors: { row: number; error: string }[]
}

// ---- Enrollments / promote ----

export interface PromoteInput {
  from_section_id: number
  to_section_id: number
  to_academic_year_id: number
}

export interface PromoteResult {
  promoted: number
  skipped: { student_id: string; reason: string }[]
}

// ---- Notices ----

export type NoticeAudience = 'school' | 'class' | 'section'

export interface Notice {
  id: string
  schoolId: string
  title: string
  body: string
  audience: NoticeAudience
  sectionId: string | null
  classId: string | null
  sendSms: boolean
  createdBy: string
  createdAt: string
  class?: SchoolClass | null
  section?: Section | null
}

export interface CreateNoticeInput {
  title: string
  body: string
  audience: NoticeAudience
  class_id?: number
  section_id?: number
  send_sms?: boolean
}

export interface CreateTeacherNoticeInput {
  title: string
  body: string
  section_id: number
  send_sms?: boolean
}

// ---- Attendance ----

export interface AttendanceRosterStudent {
  enrollment_id: string
  student_id: string
  full_name: string
  roll_no: number | null
  status: AttendanceStatus | null
}

export interface AttendanceRoster {
  date: string
  date_bs: string
  students: AttendanceRosterStudent[]
}

export interface AttendanceRecordInput {
  enrollment_id: number
  status: AttendanceStatus
}

export interface MarkAttendanceInput {
  date: string
  records: AttendanceRecordInput[]
}

// ---- Guardian ----

export interface ChildEnrollmentSummary {
  section: string
  class: string
  roll_no: number | null
}

export interface ChildSummary {
  student_id: string
  full_name: string
  is_primary: boolean
  current_enrollment: ChildEnrollmentSummary | null
}

export interface ChildAttendanceRecord {
  date: string
  date_bs: string
  status: AttendanceStatus
}
