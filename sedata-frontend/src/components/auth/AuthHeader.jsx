import { Link } from "react-router-dom";

export default function AuthHeader({
  actionTo,
  actionLabel,
  variant = "primary",
}) {
  const actionStyle =
    variant === "outline"
      ? "border border-[#dce5ea] bg-white text-[#183044] hover:bg-[#f4f7f8]"
      : "bg-[#105f5b] text-white hover:bg-[#0c4946]";

  return (
    <header className="border-b border-[#dce5ea] bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/login" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#105f5b] text-white">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </div>
          <span className="text-xl font-bold tracking-tight text-[#183044]">
            se<span className="text-[#105f5b]">Data</span>
          </span>
        </Link>

        <Link
          to={actionTo}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${actionStyle}`}
        >
          {actionLabel}
        </Link>
      </div>
    </header>
  );
}