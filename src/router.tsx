import { Navigate, Route, Routes } from 'react-router-dom'
import { LoginPage } from '@/pages/LoginPage'
import { NoAccessPage } from '@/pages/NoAccessPage'
import { AdminShell } from '@/components/shell/AdminShell'
import { TeacherShell } from '@/components/shell/TeacherShell'
import { GuardianShell } from '@/components/shell/GuardianShell'
import { RequireRole } from '@/auth/RequireRole'
import { AcademicYearsPage } from '@/pages/admin/AcademicYearsPage'
import { ClassesPage } from '@/pages/admin/ClassesPage'
import { TeachersPage } from '@/pages/admin/TeachersPage'
import { StudentsPage } from '@/pages/admin/StudentsPage'
import { StudentDetailPage } from '@/pages/admin/StudentDetailPage'
import { ImportPage } from '@/pages/admin/ImportPage'
import { PromotePage } from '@/pages/admin/PromotePage'
import { NoticesPage as AdminNoticesPage } from '@/pages/admin/NoticesPage'
import { MySectionsPage } from '@/pages/teacher/MySectionsPage'
import { AttendancePage } from '@/pages/teacher/AttendancePage'
import { NoticesPage as TeacherNoticesPage } from '@/pages/teacher/NoticesPage'
import { MyChildrenPage } from '@/pages/guardian/MyChildrenPage'
import { ChildAttendancePage } from '@/pages/guardian/ChildAttendancePage'
import { NoticesPage as GuardianNoticesPage } from '@/pages/guardian/NoticesPage'
import { useAuth } from '@/auth/AuthProvider'

function HomeRedirect() {
  const { isAuthenticated, roles } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles?.includes('school_admin')) return <Navigate to="/admin/academic-years" replace />
  if (roles?.includes('teacher')) return <Navigate to="/teach/sections" replace />
  if (roles?.includes('guardian')) return <Navigate to="/guardian/children" replace />
  return <Navigate to="/no-access" replace />
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/no-access" element={<NoAccessPage />} />

      <Route
        path="/admin"
        element={
          <RequireRole role="school_admin">
            <AdminShell />
          </RequireRole>
        }
      >
        <Route index element={<Navigate to="academic-years" replace />} />
        <Route path="academic-years" element={<AcademicYearsPage />} />
        <Route path="classes" element={<ClassesPage />} />
        <Route path="teachers" element={<TeachersPage />} />
        <Route path="students" element={<StudentsPage />} />
        <Route path="students/:id" element={<StudentDetailPage />} />
        <Route path="import" element={<ImportPage />} />
        <Route path="promote" element={<PromotePage />} />
        <Route path="notices" element={<AdminNoticesPage />} />
      </Route>

      <Route
        path="/teach"
        element={
          <RequireRole role="teacher">
            <TeacherShell />
          </RequireRole>
        }
      >
        <Route index element={<Navigate to="sections" replace />} />
        <Route path="sections" element={<MySectionsPage />} />
        <Route path="sections/:id/attendance" element={<AttendancePage />} />
        <Route path="notices" element={<TeacherNoticesPage />} />
      </Route>

      <Route
        path="/guardian"
        element={
          <RequireRole role="guardian">
            <GuardianShell />
          </RequireRole>
        }
      >
        <Route index element={<Navigate to="children" replace />} />
        <Route path="children" element={<MyChildrenPage />} />
        <Route path="children/:id/attendance" element={<ChildAttendancePage />} />
        <Route path="notices" element={<GuardianNoticesPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
