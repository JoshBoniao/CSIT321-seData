import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StudentLayout from "../../components/student/StudentLayout";
import { getStudentChallenges } from "../../services/studentChallengeService";

const panelClass = "rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6";

const inputClass =
  "w-full rounded-lg border border-[#dce5ea] bg-white px-3 py-2.5 text-sm text-[#183044] outline-none transition-colors focus:border-[#105f5b] focus:ring-2 focus:ring-[#105f5b]/10";

// Format challenge and submission dates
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

// Reusable challenge status badge
function ChallengeStatusBadge({ status }) {
  const statusConfig = {
    PENDING: {
      label: "Pending Review",
      className: "bg-amber-100 text-amber-700",
    },

    APPROVED: {
      label: "Approved",
      className: "bg-emerald-100 text-emerald-700",
    },

    REJECTED: {
      label: "Rejected",
      className: "bg-red-100 text-red-700",
    },

    UNKNOWN: {
      label: "Unknown Status",
      className: "bg-slate-100 text-slate-600",
    },
  };

  const config = statusConfig[status] || statusConfig.UNKNOWN;

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}

// Reusable challenge statistics card
function ChallengeStatCard({ label, value, description, variant = "default" }) {
  const variants = {
    default: "text-[#105f5b]",
    warning: "text-amber-700",
    success: "text-emerald-700",
    danger: "text-red-700",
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
function ChallengeFilters({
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
        Filter Challenges
      </h2>

      <p className="mt-1 text-sm text-[#546b7d]">
        Find specific challenges or narrow your records by classroom and review
        status.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* Search input */}
        <div className="min-w-0 md:col-span-2">
          <label
            htmlFor="challenge-search"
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
              id="challenge-search"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search assignments or reasons..."
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        {/* Classroom filter */}
        <div className="min-w-0">
          <label
            htmlFor="challenge-classroom"
            className="mb-2 block text-sm font-medium text-[#183044]"
          >
            Classroom
          </label>

          <select
            id="challenge-classroom"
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

        {/* Status filter */}
        <div className="min-w-0">
          <label
            htmlFor="challenge-status"
            className="mb-2 block text-sm font-medium text-[#183044]"
          >
            Challenge Status
          </label>

          <select
            id="challenge-status"
            value={statusFilter}
            onChange={(event) => onStatusChange(event.target.value)}
            className={inputClass}
          >
            <option value="all">All statuses</option>

            <option value="PENDING">Pending Review</option>

            <option value="APPROVED">Approved</option>

            <option value="REJECTED">Rejected</option>

            <option value="UNKNOWN">Unknown Status</option>
          </select>
        </div>
      </div>

      {/* Filter results and reset */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#dce5ea] pt-4">
        <p className="text-sm text-[#546b7d]" aria-live="polite">
          Showing {filteredCount} of {totalCount}{" "}
          {totalCount === 1 ? "challenge" : "challenges"}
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

// Individual challenge record
function ChallengeCard({ challenge }) {
  const statusMessages = {
    PENDING: "Your challenge is awaiting review by your teacher.",

    APPROVED:
      "Your challenge has been approved. Check your evaluation for any finalized grade updates.",

    REJECTED: "Your challenge has been reviewed and rejected.",

    UNKNOWN: "The current resolution status is unavailable.",
  };

  const statusStyles = {
    PENDING: "border-amber-200 bg-amber-50 text-amber-700",

    APPROVED: "border-emerald-200 bg-emerald-50 text-emerald-700",

    REJECTED: "border-red-200 bg-red-50 text-red-700",

    UNKNOWN: "border-slate-200 bg-slate-50 text-slate-600",
  };

  return (
    <article className={panelClass}>
      {/* Assignment and classroom information */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-lg font-semibold text-[#183044]">
            {challenge.assignmentTitle}
          </h3>

          <p className="mt-1 break-words text-sm text-[#546b7d]">
            {challenge.classroomName}
          </p>
        </div>

        <ChallengeStatusBadge status={challenge.status} />
      </div>

      {/* Challenge reason */}
      <div className="mt-5 rounded-xl border border-[#dce5ea] bg-[#f8fafc] p-4">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-[#546b7d]">
          Challenge Reason
        </h4>

        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#183044]">
          {challenge.reason || "No challenge reason available."}
        </p>
      </div>

      {/* Challenge dates */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs text-[#546b7d]">Assignment Submitted On</p>

          <p className="mt-1 text-sm font-medium text-[#183044]">
            {formatDate(challenge.submittedAt)}
          </p>
        </div>

        <div>
          <p className="text-xs text-[#546b7d]">Challenge Submitted On</p>

          <p className="mt-1 text-sm font-medium text-[#183044]">
            {formatDate(challenge.createdAt)}
          </p>
        </div>
      </div>

      {/* Resolution information */}
      <div
        className={`mt-5 rounded-lg border p-3 ${
          statusStyles[challenge.status] || statusStyles.UNKNOWN
        }`}
      >
        <div className="flex items-start gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="mt-0.5 h-5 w-5 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />

            <path strokeLinecap="round" d="M12 11v5m0-8h.01" />
          </svg>

          <p className="text-sm leading-relaxed">
            {statusMessages[challenge.status] || statusMessages.UNKNOWN}
          </p>
        </div>
      </div>

      {/* Record identifiers and navigation */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#dce5ea] pt-4">
        <div className="space-y-1">
          <p className="text-xs text-[#546b7d]">
            Challenge #{challenge.challengeId}
          </p>

          <p className="text-xs text-[#546b7d]">
            Submission #{challenge.submissionId}
          </p>
        </div>

        <Link
          to={`/student-evaluations/${challenge.submissionId}`}
          state={{ from: "challenges" }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#105f5b] px-4 py-2.5 text-sm font-semibold text-[#105f5b] transition-colors hover:bg-[#e5f5ef] sm:w-auto"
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
              d="M5 12h14m-7-7 7 7-7 7"
            />
          </svg>
        </Link>
      </div>
    </article>
  );
}

// Main My Challenges page
export default function StudentMyChallenges() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const studentId = Number(user?.user_id);

  // Page states
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filter states
  const [searchQuery, setSearchQuery] = useState("");

  const [classroomFilter, setClassroomFilter] = useState("all");

  const [statusFilter, setStatusFilter] = useState("all");

  // Retrieve student challenge records
  useEffect(() => {
    let active = true;

    async function loadChallenges() {
      try {
        const challengeData = await getStudentChallenges(studentId);

        if (active) {
          setChallenges(challengeData);
          setError("");
        }
      } catch (err) {
        if (active) {
          setChallenges([]);

          setError(err.message || "Unable to load your challenges.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadChallenges();

    return () => {
      active = false;
    };
  }, [studentId]);

  // Calculate challenge statistics
  const totalChallenges = challenges.length;

  const pendingCount = challenges.filter(
    (challenge) => challenge.status === "PENDING",
  ).length;

  const approvedCount = challenges.filter(
    (challenge) => challenge.status === "APPROVED",
  ).length;

  const rejectedCount = challenges.filter(
    (challenge) => challenge.status === "REJECTED",
  ).length;

  const resolvedCount = approvedCount + rejectedCount;

  const unknownCount =
    totalChallenges - pendingCount - approvedCount - rejectedCount;

  const resolutionPercentage =
    totalChallenges > 0
      ? Math.round((resolvedCount / totalChallenges) * 100)
      : 0;

  // Generate unique classroom filter options
  const classroomOptions = Array.from(
    new Map(
      challenges
        .filter((challenge) => challenge.classroomId != null)
        .map((challenge) => [
          String(challenge.classroomId),
          {
            id: String(challenge.classroomId),
            name: challenge.classroomName,
          },
        ]),
    ).values(),
  ).sort((a, b) => a.name.localeCompare(b.name));

  // Normalize search input
  const normalizedSearch = searchQuery.trim().toLowerCase();

  // Apply search and filters
  const filteredChallenges = challenges.filter((challenge) => {
    const matchesSearch =
      normalizedSearch === "" ||
      challenge.assignmentTitle.toLowerCase().includes(normalizedSearch) ||
      challenge.classroomName.toLowerCase().includes(normalizedSearch) ||
      challenge.reason.toLowerCase().includes(normalizedSearch);

    const matchesClassroom =
      classroomFilter === "all" ||
      String(challenge.classroomId) === classroomFilter;

    const knownStatuses = ["PENDING", "APPROVED", "REJECTED"];

    const normalizedStatus = knownStatuses.includes(challenge.status)
      ? challenge.status
      : "UNKNOWN";

    const matchesStatus =
      statusFilter === "all" || normalizedStatus === statusFilter;

    return matchesSearch && matchesClassroom && matchesStatus;
  });

  // Check whether any filters are active
  const hasActiveFilters =
    searchQuery !== "" || classroomFilter !== "all" || statusFilter !== "all";

  // Reset all filters
  function resetFilters() {
    setSearchQuery("");
    setClassroomFilter("all");
    setStatusFilter("all");
  }

  return (
    <StudentLayout user={user}>
      <div className="space-y-6">
        {/* Page banner */}
        <section className="rounded-2xl border border-[#cce7dd] bg-[#e5f5ef] p-5 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#105f5b]">
            Student Workspace
          </p>

          <h1 className="mt-2 text-2xl font-bold text-[#183044] sm:text-3xl">
            My Challenges
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-[#546b7d]">
            Track your submitted score challenges, monitor their review status,
            and stay informed about grading decisions.
          </p>
        </section>

        {/* Challenge summary statistics */}
        {!loading && !error && (
          <section
            aria-label="Challenge summary"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <ChallengeStatCard
              label="Total Challenges"
              value={totalChallenges}
              description="All your submitted challenges"
            />

            <ChallengeStatCard
              label="Pending Review"
              value={pendingCount}
              description="Awaiting teacher review"
              variant="warning"
            />

            <ChallengeStatCard
              label="Approved"
              value={approvedCount}
              description="Accepted score challenges"
              variant="success"
            />

            <ChallengeStatCard
              label="Rejected"
              value={rejectedCount}
              description="Declined score challenges"
              variant="danger"
            />
          </section>
        )}

        {/* Challenge resolution progress */}
        {!loading && !error && totalChallenges > 0 && (
          <section className={panelClass}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#183044]">
                  Challenge Resolution Progress
                </h2>

                <p className="mt-1 text-sm text-[#546b7d]">
                  {resolvedCount} of {totalChallenges} challenges have been
                  resolved.
                </p>
              </div>

              <p className="text-2xl font-bold text-[#105f5b]">
                {resolutionPercentage}%
              </p>
            </div>

            <div
              className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200"
              role="progressbar"
              aria-label="Challenge resolution progress"
              aria-valuenow={resolutionPercentage}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-[#105f5b] transition-all duration-300"
                style={{
                  width: `${resolutionPercentage}%`,
                }}
              />
            </div>

            <p className="mt-3 text-sm text-[#546b7d]">
              {resolvedCount === totalChallenges
                ? "All your challenges have been resolved."
                : `${pendingCount} ${
                    pendingCount === 1 ? "challenge is" : "challenges are"
                  } awaiting teacher review.`}
            </p>

            {unknownCount > 0 && (
              <p className="mt-2 text-xs text-slate-600">
                {unknownCount}{" "}
                {unknownCount === 1 ? "challenge has" : "challenges have"} an
                unavailable or unrecognized status.
              </p>
            )}
          </section>
        )}

        {/* Challenge information notice */}
        <section className="rounded-xl border border-blue-200 bg-blue-50 p-4">
          <div className="flex items-start gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="mt-0.5 h-5 w-5 shrink-0 text-blue-700"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />

              <path strokeLinecap="round" d="M12 11v5m0-8h.01" />
            </svg>

            <div>
              <h2 className="text-sm font-semibold text-blue-800">
                Understanding Score Challenges
              </h2>

              <p className="mt-1 text-sm leading-relaxed text-blue-700">
                Score challenges allow you to request a teacher review of your
                AI evaluation. An approved challenge does not automatically
                guarantee a change to your finalized grade.
              </p>
            </div>
          </div>
        </section>

        {/* Search and filtering */}
        {!loading && !error && challenges.length > 0 && (
          <ChallengeFilters
            searchQuery={searchQuery}
            classroomFilter={classroomFilter}
            statusFilter={statusFilter}
            classroomOptions={classroomOptions}
            onSearchChange={setSearchQuery}
            onClassroomChange={setClassroomFilter}
            onStatusChange={setStatusFilter}
            onReset={resetFilters}
            filteredCount={filteredChallenges.length}
            totalCount={totalChallenges}
            hasActiveFilters={hasActiveFilters}
          />
        )}

        {/* Challenge records heading */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[#183044]">
              Challenge Records
            </h2>

            <p className="mt-1 text-sm text-[#546b7d]">
              Review your previously submitted score challenges.
            </p>
          </div>

          {!loading && !error && (
            <span className="rounded-full bg-[#e5f5ef] px-3 py-1 text-xs font-medium text-[#105f5b]">
              {filteredChallenges.length}{" "}
              {filteredChallenges.length === 1 ? "challenge" : "challenges"}
            </span>
          )}
        </div>

        {/* Loading state */}
        {loading ? (
          <section className={panelClass} role="status">
            <div className="flex items-center gap-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#dce5ea] border-t-[#105f5b]" />

              <p className="text-sm text-[#546b7d]">
                Loading your challenges...
              </p>
            </div>
          </section>
        ) : /* Error state */
        error ? (
          <section
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-5"
          >
            <h3 className="font-semibold text-red-700">
              Unable to load challenges
            </h3>

            <p className="mt-2 break-words text-sm text-red-600">{error}</p>

            <p className="mt-3 text-xs text-red-600">
              Please check your connection or try refreshing the page.
            </p>
          </section>
        ) : /* Empty state */
        challenges.length === 0 ? (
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
                  d="M8 10h8m-8 4h5M4 5h16v12H9l-5 4V5Z"
                />
              </svg>
            </div>

            <h3 className="mt-4 text-lg font-semibold text-[#183044]">
              No challenges yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#546b7d]">
              You haven't submitted any score challenges. Your challenge records
              will appear here once you request a review of an evaluation.
            </p>

            <Link
              to="/student-grades"
              className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#105f5b] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0b4946]"
            >
              View My Grades
            </Link>
          </section>
        ) : /* No matching filter results */
        filteredChallenges.length === 0 ? (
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
              No matching challenges
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#546b7d]">
              No challenges match your current search or filters. Try adjusting
              your selections.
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
          /* Filtered challenge records */
          <div className="space-y-4">
            {filteredChallenges.map((challenge) => (
              <ChallengeCard
                key={challenge.challengeId}
                challenge={challenge}
              />
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
