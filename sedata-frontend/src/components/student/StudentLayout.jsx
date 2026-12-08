import StudentSidebar from "./StudentSidebar";
import StudentHeader from "./StudentHeader";

// Retrieve the currently logged-in user.
function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export default function StudentLayout({ user, children }) {
  const currentUser = user ?? getStoredUser();

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f9] text-[#183044] md:flex-row">
      {/* Student sidebar */}
      <StudentSidebar />

      {/* Main workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Student header */}
        <StudentHeader user={currentUser} />

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
