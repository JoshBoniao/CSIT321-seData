
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import AuthPage from "./pages/AuthPage";
import TeacherLayout from './components/teacher/TeacherLayout.jsx'
import { TeacherDashboard } from "./pages/Dashboards";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentClassrooms from "./pages/student/StudentClassrooms";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route path="/login" element={<AuthPage />} />

        <Route
          path="/student-dashboard"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        
        <Route element={<TeacherLayout />}>
          {/* teacher pages are added here, one per step */}
        </Route>

        <Route
          path="/student-classrooms"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentClassrooms />
            </ProtectedRoute>
          }
        />

        <Route
          path="/teacher-dashboard"
          element={
            <ProtectedRoute allowedRole="teacher">
              <TeacherDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
