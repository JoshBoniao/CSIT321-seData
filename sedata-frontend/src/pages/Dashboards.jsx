import { signOut } from "../api/auth.js"
import { useNavigate } from "react-router-dom";

function Navbar({ user, badgeClasses }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut()
    } catch (error) {
      window.alert(error.message)
      return
    }
    navigate("/login");
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-900 px-6 py-4 sm:px-10">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/10 text-lg">
          🛡️
        </div>
        <span className="text-xl font-extrabold tracking-tight text-white">
          se<span className="text-sky-400">Data</span>
        </span>
        <span
          className={`ml-2 rounded-full border px-3 py-1 text-[11px] font-bold tracking-wider ${badgeClasses}`}
        >
          {user.role?.toUpperCase()} ACCESS
        </span>
      </div>

      <div className="flex items-center gap-5">
        <div className="text-right">
          <div className="text-sm font-bold text-white">{user.username}</div>
          <div className="text-xs text-slate-400">{user.email}</div>
        </div>
        <button
          onClick={handleLogout}
          className="cursor-pointer rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
        >
          Sign Out
        </button>
      </div>
    </header>
  );
}

export function StudentDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <Navbar
        user={user}
        badgeClasses="border-sky-400/50 bg-sky-400/10 text-sky-400"
      />

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/60 p-7">
          <div>
            <p className="mb-2 text-xs font-bold tracking-widest text-sky-400">
              STUDENT WORKSPACE • PROTECTED SESSION
            </p>
            <h1 className="mb-1.5 text-2xl font-extrabold text-white sm:text-3xl">
              Welcome back, {user.username}
            </h1>
            <p className="max-w-xl text-sm text-slate-400">
              Your personal learning data and AI prompt submissions are isolated under Student RBAC privileges.
            </p>
          </div>

          <div className="flex flex-col gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3.5">
            <span className="text-xs font-bold text-emerald-400">
              ● AI Privacy Shield: ACTIVE
            </span>
            <span className="text-xs text-slate-400">
              User ID: #{user.user_id} • Role: student
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-2xl">📚</span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                ALLOWED
              </span>
            </div>
            <h3 className="mb-2 text-base font-bold text-white">Enrolled Courses</h3>
            <p className="text-sm leading-relaxed text-slate-400">
              View authorized course modules and sanitized AI study materials assigned by your instructors.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-2xl">🔒</span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                PROTECTED
              </span>
            </div>
            <h3 className="mb-2 text-base font-bold text-white">AI Data Masking</h3>
            <p className="text-sm leading-relaxed text-slate-400">
              Personal identifiers (email, student ID) are stripped before any AI-assisted course queries run.
            </p>
          </div>

          <div className="rounded-2xl border border-red-500/35 bg-slate-900 p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-2xl">🚫</span>
              <span className="rounded-full bg-red-500/15 px-2.5 py-1 text-[11px] font-bold text-red-300">
                RESTRICTED
              </span>
            </div>
            <h3 className="mb-2 text-base font-bold text-white">Instructor Controls</h3>
            <p className="text-sm leading-relaxed text-slate-400">
              Course creation, roster modification, and global AI policy settings are locked to Teacher accounts.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export function TeacherDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <Navbar
        user={user}
        badgeClasses="border-amber-400/50 bg-amber-400/10 text-amber-300"
      />

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/60 p-7">
          <div>
            <p className="mb-2 text-xs font-bold tracking-widest text-amber-400">
              EDUCATOR WORKSPACE • ELEVATED PRIVILEGES
            </p>
            <h1 className="mb-1.5 text-2xl font-extrabold text-white sm:text-3xl">
              Welcome, Prof. {user.username}
            </h1>
            <p className="max-w-xl text-sm text-slate-400">
              Manage courses, configure AI data-protection boundaries, and oversee student access policies.
            </p>
          </div>

          <div className="flex flex-col gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3.5">
            <span className="text-xs font-bold text-emerald-400">
              ● AI Governance Policy: ENFORCED
            </span>
            <span className="text-xs text-slate-400">
              User ID: #{user.user_id} • Role: teacher
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-2xl">🗂️</span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                TEACHER ONLY
              </span>
            </div>
            <h3 className="mb-2 text-base font-bold text-white">
              Course & Dataset Management
            </h3>
            <p className="text-sm leading-relaxed text-slate-400">
              Create new courses, publish encrypted learning resources, and assign student rosters.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-2xl">🛡️</span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                TEACHER ONLY
              </span>
            </div>
            <h3 className="mb-2 text-base font-bold text-white">
              AI Training & Prompt Guardrails
            </h3>
            <p className="text-sm leading-relaxed text-slate-400">
              Prevent uploaded syllabi, exams, and student records from being retained by external AI models.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-2xl">📊</span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                ACTIVE
              </span>
            </div>
            <h3 className="mb-2 text-base font-bold text-white">Access Audit Logs</h3>
            <p className="text-sm leading-relaxed text-slate-400">
              Monitor authenticated student logins and verify role-based route enforcement across seData.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}