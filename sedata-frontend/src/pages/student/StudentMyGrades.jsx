import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StudentLayout from "../../components/student/StudentLayout";
import { getStudentGrades } from "../../services/studentGradeService";

const panelClass = "rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6";

const inputClass =
  "w-full rounded-lg border border-[#dce5ea] bg-white px-3 py-2.5 text-sm text-[#183044] outline-none transition-colors focus:border-[#105f5b] focus:ring-2 focus:ring-[#105f5b]/10";

// Format date and time
function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Grading status indicator
function GradeStatusBadge({ status }) {
  const statusConfig = {
    finalized: {
      label: "Finalized",
      className: "bg-emerald-100 text-emerald-700",
    },
    evaluated: {
      label: "AI Evaluated",
      className: "bg-blue-100 text-blue-700",
    },
    pending: {
      label: "Awaiting Evaluation",
      className: "bg-amber-100 text-amber-700",
    },
  };

  const config = statusConfig[status] || statusConfig.pending;

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}

// Reusable grade statistics card
function GradeStatCard({ label, value, description, variant = "default" }) {
  const variants = {
    default: "text-[#105f5b]",
    success: "text-emerald-700",
    info: "text-blue-700",
    warning: "text-amber-700",
  };

  return (
    <article className={panelClass}>
      <p className="text-sm font-medium text-[#546b7d]">{label}</p>

      <p
        className={`mt-3 text-3xl font-bold ${
          variants[variant] || variants.default
        }`}
      >
        {value}
      </p>

      <p className="mt-2 text-xs leading-relaxed text-[#546b7d]">
        {description}
      </p>
    </article>
  );
}

// Search and filtering controls
function GradeFilters({
  searchQuery,
  classroomFilter,
  statusFilter,
  classroomOptions,
  onSearchChange,
  onClassroomChange,
  onStatusChange,
  onReset,
  filteredCount,
  totalCount,
  hasActiveFilters,
}) {
  return (
    <section className={panelClass}>
      <h2 className="text-lg font-semibold text-[#183044]">
        Filter Grade Records
      </h2>

      <p className="mt-1 text-sm text-[#546b7d]">
        Find specific assignments or narrow your grade records.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* Search input */}
        <div className="min-w-0 md:col-span-2">
          <label
            htmlFor="grade-search"
            className="mb-2 block text-sm font-medium text-[#183044]"
          >
            Search
          </label>

          <div className="relative">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />

              <path strokeLinecap="round" d="m16 16 4 4" />
            </svg>

            <input
              id="grade-search"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search assignments or classrooms..."
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        {/* Classroom filter */}
        <div className="min-w-0">
          <label
            htmlFor="grade-classroom"
            className="mb-2 block text-sm font-medium text-[#183044]"
          >
            Classroom
          </label>

          <select
            id="grade-classroom"
            value={classroomFilter}
            onChange={(event) => onClassroomChange(event.target.value)}
            className={inputClass}
          >
            <option value="all">All classrooms</option>

            {classroomOptions.map((classroom) => (
              <option key={classroom.id} value={classroom.id}>
                {classroom.name}
              </option>
            ))}
          </select>
        </div>

        {/* Grading status filter */}
        <div className="min-w-0">
          <label
            htmlFor="grade-status"
            className="mb-2 block text-sm font-medium text-[#183044]"
          >
            Grading Status
          </label>

          <select
            id="grade-status"
            value={statusFilter}
            onChange={(event) => onStatusChange(event.target.value)}
            className={inputClass}
          >
            <option value="all">All statuses</option>

            <option value="finalized">Finalized</option>

            <option value="evaluated">AI Evaluated</option>

            <option value="pending">Awaiting Evaluation</option>
          </select>
        </div>
      </div>

      {/* Filter results and reset */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#dce5ea] pt-4">
        <p className="text-sm text-[#546b7d]" aria-live="polite">
          Showing {filteredCount} of {totalCount}{" "}
          {totalCount === 1 ? "record" : "records"}
        </p>

        <button
          type="button"
          onClick={onReset}
          disabled={!hasActiveFilters}
          className="rounded-lg border border-[#dce5ea] px-4 py-2 text-sm font-medium text-[#105f5b] transition-colors hover:bg-[#e5f5ef] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset Filters
        </button>
      </div>
    </section>
  );
}

// Individual grade record
function GradeCard({ grade }) {
  return (
    <article className={panelClass}>
      {/* Assignment information */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-lg font-semibold text-[#183044]">
            {grade.assignmentTitle}
          </h3>

          <p className="mt-1 break-words text-sm text-[#546b7d]">
            {grade.classroomName}
          </p>
        </div>

        <GradeStatusBadge status={grade.status} />
      </div>

      {/* Grade information */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* AI score */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-medium text-slate-600">
            AI Evaluation Score
          </p>

          <p className="mt-2 break-words text-3xl font-bold text-[#183044]">
            {grade.aiScore ?? "—"}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Preliminary AI-generated score
          </p>
        </div>

        {/* Final score */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-medium text-emerald-700">Final Score</p>

          <p className="mt-2 break-words text-3xl font-bold text-[#105f5b]">
            {grade.finalScore ?? "—"}
          </p>

          <p className="mt-2 text-xs text-emerald-700">
            {grade.finalScore !== null
              ? "Finalized grade"
              : "Awaiting finalization"}
          </p>
        </div>
      </div>

      {/* Grading timestamps */}
      <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#dce5ea] pt-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <p className="text-xs text-[#546b7d]">Submitted On</p>

          <p className="mt-1 text-sm font-medium text-[#183044]">
            {formatDate(grade.submittedAt)}
          </p>
        </div>

        <div>
          <p className="text-xs text-[#546b7d]">Evaluated On</p>

          <p className="mt-1 text-sm font-medium text-[#183044]">
            {grade.evaluatedAt
              ? formatDate(grade.evaluatedAt)
              : "Not evaluated yet"}
          </p>
        </div>

        <div>
          <p className="text-xs text-[#546b7d]">Finalized On</p>

          <p className="mt-1 text-sm font-medium text-[#183044]">
            {grade.finalizedAt
              ? formatDate(grade.finalizedAt)
              : "Not finalized yet"}
          </p>
        </div>
      </div>

      {/* Finalization information */}
      {grade.scoredBy && (
        <div className="mt-4 rounded-lg bg-[#f4f7f9] p-3">
          <p className="break-words text-sm text-[#546b7d]">
            Scored by:{" "}
            <span className="font-semibold text-[#183044]">
              {grade.scoredBy}
            </span>
          </p>
        </div>
      )}

      {/* Grade record footer and navigation */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#dce5ea] pt-4">
        <p className="text-xs text-[#546b7d]">
          Submission #{grade.submissionId}
        </p>

        <Link
          to={`/student-evaluations/${grade.submissionId}`}
          state={{ from: "grades" }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#105f5b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0b4946] sm:w-auto"
        >
          View Evaluation
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 12h16m-6-6 6 6-6 6"
            />
          </svg>
        </Link>
      </div>
    </article>
  );
}

// Main page component
export default function StudentMyGrades() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const studentId = Number(user?.user_id);

  // Page states
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filter states
  const [searchQuery, setSearchQuery] = useState("");

  const [classroomFilter, setClassroomFilter] = useState("all");

  const [statusFilter, setStatusFilter] = useState("all");

  // Retrieve student grade records
  useEffect(() => {
    let active = true;

    async function loadGrades() {
      setLoading(true);
      setError("");
      setGrades([]);

      try {
        const gradeData = await getStudentGrades(studentId);

        if (active) {
          setGrades(gradeData);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load your grades.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadGrades();

    return () => {
      active = false;
    };
  }, [studentId]);

  // Derive statistics from all grade records
  const totalSubmissions = grades.length;

  const finalizedCount = grades.filter(
    (grade) => grade.status === "finalized",
  ).length;

  const evaluatedCount = grades.filter(
    (grade) => grade.status === "evaluated",
  ).length;

  const pendingCount = grades.filter(
    (grade) => grade.status === "pending",
  ).length;

  const awaitingFinalization = totalSubmissions - finalizedCount;

  const finalizationPercentage =
    totalSubmissions > 0
      ? Math.round((finalizedCount / totalSubmissions) * 100)
      : 0;

  // Generate unique classroom options
  const classroomOptions = Array.from(
    new Map(
      grades
        .filter((grade) => grade.classroomId != null)
        .map((grade) => [
          String(grade.classroomId),
          {
            id: String(grade.classroomId),
            name: grade.classroomName,
          },
        ]),
    ).values(),
  ).sort((a, b) => a.name.localeCompare(b.name));

  // Normalize the search input
  const normalizedSearch = searchQuery.trim().toLowerCase();

  // Filter grade records
  const filteredGrades = grades.filter((grade) => {
    const matchesSearch =
      normalizedSearch === "" ||
      grade.assignmentTitle.toLowerCase().includes(normalizedSearch) ||
      grade.classroomName.toLowerCase().includes(normalizedSearch);

    const matchesClassroom =
      classroomFilter === "all" ||
      String(grade.classroomId) === classroomFilter;

    const matchesStatus =
      statusFilter === "all" || grade.status === statusFilter;

    return matchesSearch && matchesClassroom && matchesStatus;
  });

  // Determine whether filters are active
  const hasActiveFilters =
    searchQuery !== "" || classroomFilter !== "all" || statusFilter !== "all";

  // Reset all filters
  function resetFilters() {
    setSearchQuery("");
    setClassroomFilter("all");
    setStatusFilter("all");
  }

  return (
    <StudentLayout>
      <div className="space-y-6">
        {/* Page banner */}
        <section className="rounded-2xl border border-[#cce7dd] bg-[#e5f5ef] p-5 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#105f5b]">
            Student Workspace
          </p>

          <h1 className="mt-2 text-2xl font-bold text-[#183044] sm:text-3xl">
            My Grades
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-[#546b7d]">
            Review your academic performance, preliminary AI evaluation scores,
            and finalized grades across your classrooms.
          </p>
        </section>

        {/* Grade summary statistics */}
        {!loading && !error && (
          <section
            aria-label="Grade summary"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <GradeStatCard
              label="Total Submissions"
              value={totalSubmissions}
              description="All your submitted work"
            />

            <GradeStatCard
              label="Finalized Grades"
              value={finalizedCount}
              description="Completed grade finalizations"
              variant="success"
            />

            <GradeStatCard
              label="AI Evaluated"
              value={evaluatedCount}
              description="Evaluated but not finalized"
              variant="info"
            />

            <GradeStatCard
              label="Awaiting Evaluation"
              value={pendingCount}
              description="Submissions not yet evaluated"
              variant="warning"
            />
          </section>
        )}

        {/* Grade finalization progress */}
        {!loading && !error && totalSubmissions > 0 && (
          <section className={panelClass}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#183044]">
                  Grade Finalization Progress
                </h2>

                <p className="mt-1 text-sm text-[#546b7d]">
                  {finalizedCount} of {totalSubmissions} submissions have
                  finalized grades.
                </p>
              </div>

              <p className="text-2xl font-bold text-[#105f5b]">
                {finalizationPercentage}%
              </p>
            </div>

            <div
              className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200"
              role="progressbar"
              aria-label="Grade finalization progress"
              aria-valuenow={finalizationPercentage}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-[#105f5b] transition-all duration-300"
                style={{
                  width: `${finalizationPercentage}%`,
                }}
              />
            </div>

            <p className="mt-3 text-sm text-[#546b7d]">
              {awaitingFinalization === 0
                ? "All your submissions have finalized grades."
                : `${awaitingFinalization} ${
                    awaitingFinalization === 1
                      ? "submission is"
                      : "submissions are"
                  } awaiting finalization.`}
            </p>
          </section>
        )}

        {/* Grading notice */}
        <section className="rounded-xl border border-blue-200 bg-blue-50 p-4">
          <h2 className="text-sm font-semibold text-blue-800">
            Understanding Your Grades
          </h2>

          <p className="mt-1 text-sm leading-relaxed text-blue-700">
            AI evaluation scores are preliminary. Your finalized grades are
            displayed separately once finalization has been recorded.
          </p>
        </section>

        {/* Search and filtering */}
        {!loading && !error && grades.length > 0 && (
          <GradeFilters
            searchQuery={searchQuery}
            classroomFilter={classroomFilter}
            statusFilter={statusFilter}
            classroomOptions={classroomOptions}
            onSearchChange={setSearchQuery}
            onClassroomChange={setClassroomFilter}
            onStatusChange={setStatusFilter}
            onReset={resetFilters}
            filteredCount={filteredGrades.length}
            totalCount={grades.length}
            hasActiveFilters={hasActiveFilters}
          />
        )}

        {/* Grade records heading */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[#183044]">
              Grade Records
            </h2>

            <p className="mt-1 text-sm text-[#546b7d]">
              Review the grading status of your submitted work.
            </p>
          </div>

          {!loading && !error && (
            <span className="rounded-full bg-[#e5f5ef] px-3 py-1 text-xs font-medium text-[#105f5b]">
              {filteredGrades.length}{" "}
              {filteredGrades.length === 1 ? "record" : "records"}
            </span>
          )}
        </div>

        {/* Loading state */}
        {loading ? (
          <section className={panelClass} role="status">
            <p className="text-sm text-[#546b7d]">Loading your grades...</p>
          </section>
        ) : /* Error state */
        error ? (
          <section
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-5"
          >
            <h3 className="font-semibold text-red-700">
              Unable to load grades
            </h3>

            <p className="mt-2 break-words text-sm text-red-600">{error}</p>
          </section>
        ) : /* No submissions state */
        grades.length === 0 ? (
          <section className={`${panelClass} text-center`}>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e5f5ef]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-7 w-7 text-[#105f5b]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12h6m-6 4h6M7 3h7l5 5v13H7V3Z"
                />
              </svg>
            </div>

            <h3 className="mt-4 text-lg font-semibold text-[#183044]">
              No grade records yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#546b7d]">
              Your grade records will appear here after you submit assignments
              in your classrooms.
            </p>

            <Link
              to="/student-classrooms"
              className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#105f5b] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0b4946]"
            >
              Browse Classrooms
            </Link>
          </section>
        ) : /* No matching filter results */
        filteredGrades.length === 0 ? (
          <section className={`${panelClass} text-center`}>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f4f7f9]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-7 w-7 text-[#546b7d]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />

                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m16 16 4 4M9 9l4 4m0-4-4 4"
                />
              </svg>
            </div>

            <h3 className="mt-4 text-lg font-semibold text-[#183044]">
              No matching grade records
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#546b7d]">
              No grade records match your current search or filters. Try
              adjusting your selections.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-lg border border-[#dce5ea] px-4 py-2 text-sm font-semibold text-[#105f5b] transition-colors hover:bg-[#e5f5ef]"
            >
              Clear Filters
            </button>
          </section>
        ) : (
          /* Filtered grade records */
          <div className="space-y-4">
            {filteredGrades.map((grade) => (
              <GradeCard key={grade.submissionId} grade={grade} />
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
