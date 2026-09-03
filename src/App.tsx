import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { ThemeProvider } from './context/ThemeContext';

// Common Components
import { ToastContainer } from './components/common/ToastContainer';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';

// Student Pages
import { StudentDashboard } from './pages/student/StudentDashboard';
import { StudentAssignments } from './pages/student/StudentAssignments';
import { StudentAssessments } from './pages/student/StudentAssessments';
import { StudentResults } from './pages/student/StudentResults';
import { StudentProfile } from './pages/student/StudentProfile';
import { StudentNotifications } from './pages/student/StudentNotifications';

// Instructor Pages
import { InstructorDashboard } from './pages/instructor/InstructorDashboard';
import { InstructorAssignments } from './pages/instructor/InstructorAssignments';
import { InstructorMessages } from './pages/instructor/InstructorMessages';
import { InstructorCreateAssessment } from './pages/instructor/InstructorCreateAssessment';
import { InstructorGrading } from './pages/instructor/InstructorGrading';
import { InstructorAnalytics } from './pages/instructor/InstructorAnalytics';

// Admin Pages
import { AdminStudents } from './pages/admin/AdminStudents';
import { AdminInstructors } from './pages/admin/AdminInstructors';
import { AdminGrades } from './pages/admin/AdminGrades';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminDepartments } from './pages/admin/AdminDepartments';
import { AdminReports } from './pages/admin/AdminReports';

// Common Page
import { CalendarPage } from './pages/common/CalendarPage';

// Root redirect handler
const RootRedirect: React.FC = () => {
  const { currentUser } = useAuth();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (currentUser.role === 'student') return <Navigate to="/student-dashboard" replace />;
  if (currentUser.role === 'instructor') return <Navigate to="/instructor-assignments" replace />;
  return <Navigate to="/admin-students" replace />;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <BrowserRouter>
            <ToastContainer />
            <Routes>
              {/* Public Authentication Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

              {/* Student Routes */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/student-dashboard" element={<StudentDashboard />} />
                <Route path="/student-assignments" element={<StudentAssignments />} />
                <Route path="/student-assessments" element={<StudentAssessments />} />
                <Route path="/student-results" element={<StudentResults />} />
                <Route path="/student-profile" element={<StudentProfile />} />
                <Route path="/student-notifications" element={<StudentNotifications />} />
              </Route>

              {/* Instructor Routes */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={['instructor']}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/instructor-dashboard" element={<InstructorDashboard />} />
                <Route path="/instructor-assignments" element={<InstructorAssignments />} />
                <Route path="/instructor-messages" element={<InstructorMessages />} />
                <Route path="/instructor-create-assessment" element={<InstructorCreateAssessment />} />
                <Route path="/instructor-grading" element={<InstructorGrading />} />
                <Route path="/instructor-analytics" element={<InstructorAnalytics />} />
              </Route>

              {/* Admin Routes (Only Student Details, Instructor Details, and Student Grades) */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/admin-students" element={<AdminStudents />} />
                <Route path="/admin-instructors" element={<AdminInstructors />} />
                <Route path="/admin-grades" element={<AdminGrades />} />
                <Route path="/admin-dashboard" element={<Navigate to="/admin-students" replace />} />
                <Route path="/admin-users" element={<Navigate to="/admin-students" replace />} />
                <Route path="/admin-departments" element={<AdminDepartments />} />
                <Route path="/admin-reports" element={<AdminReports />} />
              </Route>

              {/* Shared Calendar accessible by all logged in roles */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={['student', 'instructor', 'admin']}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/calendar" element={<CalendarPage />} />
              </Route>

              {/* Index & Fallback */}
              <Route path="/" element={<RootRedirect />} />
              <Route path="*" element={<RootRedirect />} />
            </Routes>
          </BrowserRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
