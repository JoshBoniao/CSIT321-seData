
import { Link } from "react-router-dom";
import StudentLayout from "../../components/student/StudentLayout";

function MetricCard({ label, value }) {
  return (
    <article className="rounded-xl border border-[#dce5ea] bg-white p-5">
      <p className="text-sm text-[#546b7d]">
        {label}
      </p>

      <strong className="mt-2 block text-3xl font-bold text-[#183044]">
        {value}
      </strong>
    </article>
  );
}

export default function StudentDashboard() {
  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const metrics = [
    {
      id: "classrooms",
      label: "Joined classrooms",
      value: "—",
    },
    {
      id: "awaiting",
      label: "Awaiting submission",
      value: "—",
    },
    {
      id: "graded",
      label: "Graded assignments",
      value: "—",
    },
  ];

  return (
    <StudentLayout user={user}>
      {/* Page heading */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#183044] sm:text-3xl">
          Student dashboard
        </h1>

        <p className="mt-2 text-sm text-[#546b7d]">
          Find your classes, track assignments, and review your grades.
        </p>
      </div>

      {/* Welcome section */}
      <section className="mb-6 flex flex-col gap-5 rounded-xl border border-[#c6e2d8] bg-[#e1f2ed] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#183044] sm:text-2xl">
            Welcome back, {user.username || "Student"}
          </h2>

          <p className="mt-2 text-sm text-[#546b7d]">
            Your classroom activity will appear here.
          </p>
        </div>

        <Link
          to="/student-classrooms"
          className="w-full rounded-lg bg-[#105f5b] px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#0c4946] sm:w-auto"
        >
          Browse classrooms
        </Link>
      </section>

      {/* Dashboard metrics */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((metric) => (
          <MetricCard
            key={metric.id}
            label={metric.label}
            value={metric.value}
          />
        ))}
      </div>

      {/* Assignments section */}
      <section className="rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#183044]">
            Assignments
          </h2>

          <button
            type="button"
            disabled
            title="Coming soon"
            className="cursor-not-allowed text-sm font-semibold text-slate-400"
          >
            View all →
          </button>
        </div>

        <div className="rounded-lg border border-dashed border-[#dce5ea] px-4 py-8 text-center">
          <p className="text-sm text-[#546b7d]">
            Assignment data is not yet available.
          </p>
        </div>
      </section>
    </StudentLayout>
  );
}
