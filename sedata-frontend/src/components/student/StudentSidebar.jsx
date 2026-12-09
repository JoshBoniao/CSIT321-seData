import { signOut } from "../../api/auth.js"
import { NavLink, useNavigate } from "react-router-dom";

const menuItems = [
  {
    label: "Overview",
    path: "/student-dashboard",
    icon: "◫",
    available: true,
  },
  {
    label: "Classrooms",
    path: "/student-classrooms",
    icon: "▤",
    available: true,
  },
  {
    label: "Assignments",
    path: "/student-assignments",
    icon: "≡",
    available: true,
  },
  {
    label: "My Submissions",
    path: "/student-submissions",
    icon: "▣",
    available: true,
  },
  {
    label: "My Grades",
    path: "/student-grades",
    icon: "★",
    available: true,
  },
  {
    label: "My Challenges",
    path: "/student-challenges",
    icon: "⚑",
    available: true,
  },
  {
    label: "Data privacy",
    path: "/student-privacy",
    icon: "◇",
    available: true,
  },
];

export default function StudentSidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut()
    } catch (error) {
      window.alert(error.message)
      return
    }
    navigate("/login", { replace: true });
  };

  return (
    <aside className="flex w-full flex-col bg-[#102a3b] p-4 text-white md:min-h-screen md:w-64 md:shrink-0">
      {/* SeData branding */}
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#a9ead0] text-xl font-bold text-[#102a3b]">
          S
        </div>

        <div>
          <h1 className="text-xl font-bold">SeData</h1>
          <p className="text-xs text-slate-300">Assessment workspace</p>
        </div>
      </div>

      {/* Student navigation */}
      <nav
        aria-label="Student workspace"
        className="grid grid-cols-2 gap-2 md:flex md:flex-col"
      >
        {menuItems.map((item) =>
          item.available ? (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#23465a] text-[#a9ead0]"
                    : "text-slate-200 hover:bg-[#23465a]"
                }`
              }
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ) : (
            <button
              key={item.path}
              type="button"
              disabled
              title="Coming soon"
              className="flex cursor-not-allowed items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium text-slate-400"
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </button>
          ),
        )}
      </nav>

      {/* Sign out */}
      <div className="mt-6 md:mt-auto">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center justify-center rounded-lg border border-slate-600 px-4 py-3 text-sm transition hover:bg-[#23465a]"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
