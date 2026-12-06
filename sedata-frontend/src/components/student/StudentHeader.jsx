
export default function StudentHeader({ user }) {
  const username = user?.username || "Student";

  const initials = username
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dce5ea] bg-white px-4 py-4 sm:px-8">

      {/* Workspace badge */}
      <span className="rounded-full bg-[#e1edf7] px-3 py-1.5 text-xs font-semibold text-[#23465a]">
        Student workspace
      </span>

      {/* Student account */}
      <div className="flex items-center gap-3">

        {/* Profile avatar */}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#d9eee8] text-sm font-bold text-[#14554e]">
          {initials}
        </div>

        {/* Student information */}
        <div>
          <p className="text-sm font-semibold text-[#183044]">
            {username}
          </p>

          <p className="text-xs text-[#546b7d]">
            Student account
          </p>
        </div>

      </div>

    </header>
  );
}
