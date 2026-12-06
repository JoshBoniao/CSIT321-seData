
import StudentSidebar from "./StudentSidebar";
import StudentHeader from "./StudentHeader";

export default function StudentLayout({ user, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f9] text-[#183044] md:flex-row">

      {/* Student sidebar */}
      <StudentSidebar />

      {/* Main workspace */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Student header */}
        <StudentHeader user={user} />

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>

      </div>

    </div>
  );
}
