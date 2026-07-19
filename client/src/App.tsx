import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './contexts/AuthContext';
import { AppLayout } from './components/AppLayout';
import { RequireAuth } from './components/RequireAuth';
import {
  HomeEntry,
  ManagementOnly,
  FacultyOnly,
  StudentOnly,
} from './components/RoleGates';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ManagementPage } from './pages/ManagementPage';
import { SchedulePage } from './pages/SchedulePage';
import { ManagementRequestsPage } from './pages/ManagementRequestsPage';
import { FacultyHomePage } from './pages/FacultyHomePage';
import { FacultyTimetablePage } from './pages/FacultyTimetablePage';
import { FacultyRequestsPage } from './pages/FacultyRequestsPage';
import { FacultyProgressPage } from './pages/FacultyProgressPage';
import { ExamResultsPage } from './pages/ExamResultsPage';
import { StudentPortalPage } from './pages/StudentPortalPage';
import { StudentMyProgressPage } from './pages/StudentMyProgressPage';
import { StudentExamProgressPage } from './pages/StudentExamProgressPage';
import { StudentTimetablePage } from './pages/StudentTimetablePage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster richColors position="top-right" />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<HomeEntry />} />

              <Route
                path="/dashboard"
                element={
                  <ManagementOnly>
                    <DashboardPage />
                  </ManagementOnly>
                }
              />
              <Route
                path="/management"
                element={
                  <ManagementOnly>
                    <ManagementPage />
                  </ManagementOnly>
                }
              />
              <Route
                path="/schedule"
                element={
                  <ManagementOnly>
                    <SchedulePage />
                  </ManagementOnly>
                }
              />
              <Route
                path="/timetable-requests"
                element={
                  <ManagementOnly>
                    <ManagementRequestsPage />
                  </ManagementOnly>
                }
              />

              <Route
                path="/faculty"
                element={
                  <FacultyOnly>
                    <FacultyHomePage />
                  </FacultyOnly>
                }
              />
              <Route
                path="/faculty/timetable"
                element={
                  <FacultyOnly>
                    <FacultyTimetablePage />
                  </FacultyOnly>
                }
              />
              <Route
                path="/faculty/requests"
                element={
                  <FacultyOnly>
                    <FacultyRequestsPage />
                  </FacultyOnly>
                }
              />
              <Route
                path="/faculty/progress"
                element={
                  <FacultyOnly>
                    <FacultyProgressPage />
                  </FacultyOnly>
                }
              />
              <Route
                path="/faculty/exam-results"
                element={
                  <FacultyOnly>
                    <ExamResultsPage />
                  </FacultyOnly>
                }
              />

              <Route
                path="/student"
                element={
                  <StudentOnly>
                    <StudentPortalPage />
                  </StudentOnly>
                }
              />
              <Route
                path="/student/progress"
                element={
                  <StudentOnly>
                    <StudentMyProgressPage />
                  </StudentOnly>
                }
              />
              <Route
                path="/student/exam-progress"
                element={
                  <StudentOnly>
                    <StudentExamProgressPage />
                  </StudentOnly>
                }
              />
              <Route
                path="/student/timetable"
                element={
                  <StudentOnly>
                    <StudentTimetablePage />
                  </StudentOnly>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
