import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, allowedRole }) {
  const storedUser = localStorage.getItem("user");

  // 1. Not logged in at all -> send to Login page
  if (!storedUser) {
    return <Navigate to="/login" replace />;
  }

  const user = JSON.parse(storedUser);

  // 2. Logged in, but wrong role -> redirect to their own dashboard
  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === "teacher" ? "/teacher-dashboard" : "/student-dashboard"}
        replace
      />
    );
  }

  // 3. Authorized -> render the page
  return children;
}