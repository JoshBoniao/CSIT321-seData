import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import TeacherLayout from "./components/teacher/TeacherLayout.jsx";
import TeacherDashboard from "./pages/teacher/TeacherDashboard.jsx";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentClassrooms from "./pages/student/StudentClassrooms";
import StudentClassroomDetails from "./pages/student/StudentClassroomDetails";
import StudentAssignmentDetails from "./pages/student/StudentAssignmentDetails";
import GradingFinalization from "./pages/teacher/GradingFinalization.jsx";
import StudentMySubmissions from "./pages/student/StudentMySubmissions";
import StudentEvaluationDetails from "./pages/student/StudentEvaluationDetails";
import StudentMyGrades from "./pages/student/StudentMyGrades";
import StudentMyChallenges from "./pages/student/StudentMyChallenges";
import StudentMyAssignments from "./pages/student/StudentMyAssignments";
import StudentDataPrivacy from "./pages/student/StudentDataPrivacy";
import ProtectedRoute from "./components/ProtectedRoute";
import TeacherClassroom from "./pages/teacher/TeacherClassroom.jsx";
import AssignmentForm from "./pages/teacher/AssignmentForm.jsx";
import RubricManagement from "./pages/teacher/RubricManagement.jsx";
import ChallengeManagement from "./pages/teacher/ChallengeManagement.jsx";
import ClassroomDetails from "./pages/teacher/ClassroomDetails.jsx";
import AssignmentSubmissions from "./pages/teacher/AssignmentSubmissions.jsx";
import GradeRecords from "./pages/teacher/GradeRecords.jsx";
import GradingPage from "./pages/teacher/GradingPage.jsx";
import DeletionRequestManagement from "./pages/teacher/DeletionRequestManagement.jsx";

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

function HomeRedirect() {
  const user = getStoredUser();

  if (user?.role === "teacher") {
    return <Navigate to="/TeacherDashboard" replace />;
  }

  if (user?.role === "student") {
    return <Navigate to="/student-dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterPage />} />


        <Route
          path="/student-dashboard"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          element={
            <ProtectedRoute allowedRole="teacher">
              <TeacherLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="assignments/:id/submissions"
            element={<AssignmentSubmissions />}
          />
          <Route path="TeacherDashboard" element={<TeacherDashboard />} />
          <Route path="classrooms" element={<TeacherClassroom />} />
          <Route
            path="classrooms/:classroomId/assignments/new"
            element={<AssignmentForm />}
          />
          <Route path="classrooms/:id" element={<ClassroomDetails />} />
          <Route path="assignments/:id/edit" element={<AssignmentForm />} />
          <Route path="rubrics" element={<RubricManagement />} />
          <Route path="grading/:submissionId" element={<GradingPage />} />
          <Route path="grading" element={<GradingFinalization />} />
          <Route path="grades" element={<GradeRecords />} />
          <Route path="challenges" element={<ChallengeManagement />} />
          <Route
            path="deletion-requests"
            element={<DeletionRequestManagement />}
          />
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
          path="/student-classrooms/:id"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentClassroomDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student-assignments/:id"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentAssignmentDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student-assignments"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentMyAssignments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student-submissions"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentMySubmissions />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student-evaluations/:id"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentEvaluationDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student-grades"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentMyGrades />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student-challenges"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentMyChallenges />
            </ProtectedRoute>
          }
        />

        

        <Route
          path="/student-privacy"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentDataPrivacy />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
