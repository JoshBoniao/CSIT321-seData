import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import AuthPage from "./pages/AuthPage";
import TeacherLayout from "./components/teacher/TeacherLayout.jsx";
import { TeacherDashboard } from "./pages/Dashboards";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentClassrooms from "./pages/student/StudentClassrooms";
import ProtectedRoute from "./components/ProtectedRoute";
import TeacherClassroom from './pages/TeacherClassroom.jsx'

function HomeRedirect() {
  try {
    const user = JSON.parse(
      localStorage.getItem("user") || "null"
    );

    if (user?.role === "teacher") {
      return <Navigate to="/teacher-dashboard" replace />;
    }

    if (user?.role === "student") {
      return <Navigate to="/student-dashboard" replace />;
    }
  } catch {
    localStorage.removeItem("user");
  }

  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<HomeRedirect />}
        />

        <Route
          path="/login"
          element={<AuthPage />}
        />

        <Route
          path="/student-dashboard"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        <Route element={<TeacherLayout />}>
          <Route index element={<TeacherDashboard />} />
          <Route path="classrooms" element={<TeacherClassroom />} />
          {/* Teacher pages are added here */}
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