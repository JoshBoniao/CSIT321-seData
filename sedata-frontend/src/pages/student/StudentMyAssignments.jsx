import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import StudentLayout from "../../components/student/StudentLayout";
import useCurrentTime from "../../hooks/useCurrentTime";
import { getStudentAssignments } from "../../services/studentAssignmentService";

const panelClass = "rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6";

const inputClass =
  "w-full rounded-lg border border-[#dce5ea] bg-white px-3 py-2.5 text-sm text-[#183044] outline-none transition-colors focus:border-[#105f5b] focus:ring-2 focus:ring-[#105f5b]/10";

// Format assignment deadlines and submission dates
function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Determine the current assignment status
function getAssignmentStatus(assignment, currentTime) {
  if (assignment.hasSubmission) {
    return "submitted";
  }

  const deadline = Date.parse(assignment.dueDate);

  if (Number.isFinite(deadline) && deadline < currentTime) {
    return "overdue";
  }

  return "todo";
}

// Reusable assignment status badge
function AssignmentStatusBadge({ status }) {
  const configurations = {
    submitted: {
      label: "Submitted",
      style: "bg-emerald-100 text-emerald-700",
    },

    overdue: {
      label: "Overdue",
      style: "bg-red-100 text-red-700",
    },

    todo: {
      label: "To Do",
      style: "bg-amber-100 text-amber-700",
    },
  };

  const configuration = configurations[status];

  return (
    <span
      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${configuration.style}`}
    >
      {configuration.label}
    </span>
  );
}

// Reusable summary statistics card
function AssignmentStatCard({
  label,
  value,
  description,
  variant = "default",
}) {
  const styles = {
    default: "text-[#105f5b]",
    todo: "text-amber-700",
    submitted: "text-emerald-700",
    overdue: "text-red-700",
  };

  return (
    <article className={panelClass}>
      <p className="text-sm font-medium text-[#546b7d]">{label}</p>

      <p className={`mt-2 text-3xl font-bold ${styles[variant]}`}>{value}</p>

      <p className="mt-2 text-xs leading-relaxed text-[#546b7d]">
        {description}
      </p>
    </article>
  );
}

// Reusable assignment card
function AssignmentCard({ assignment, status }) {
  return (
    <article className={`${panelClass} flex flex-col`}>
      {/* Assignment heading */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-lg font-semibold text-[#183044]">
            {assignment.assignmentTitle}
          </h3>

          <p className="mt-1 break-words text-sm text-[#546b7d]">
            {assignment.classroomName}
          </p>
        </div>

        <AssignmentStatusBadge status={status} />
      </div>

      {/* Assignment instructions preview */}
      <div className="mt-4 rounded-lg bg-[#f8fafc] p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#546b7d]">
          Instructions
        </p>

        <p className="mt-2 line-clamp-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#183044]">
          {assignment.instructions || "No instructions provided."}
        </p>
      </div>

      {/* Assignment dates */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold text-[#546b7d]">Due Date</p>

          <p
            className={`mt-1 text-sm font-medium ${
              status === "overdue" ? "text-red-700" : "text-[#183044]"
            }`}
          >
            {assignment.dueDate
              ? formatDate(assignment.dueDate)
              : "No deadline"}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold text-[#546b7d]">
            Submission Date
          </p>

          <p className="mt-1 text-sm font-medium text-[#183044]">
            {assignment.hasSubmission
              ? formatDate(assignment.submittedAt)
              : "Not submitted"}
          </p>
        </div>
      </div>

      {/* Overdue notice */}
      {status === "overdue" && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
          <p className="text-sm text-red-700">
            The deadline for this assignment has passed.
          </p>
        </div>
      )}

      {/* Submitted notice */}
      {status === "submitted" && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
          <p className="text-sm text-emerald-700">
            Your work has already been submitted.
          </p>
        </div>
      )}

      {/* Assignment navigation */}
      <div className="mt-auto pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#dce5ea] pt-4">
          <p className="text-xs text-[#546b7d]">
            Assignment #{assignment.assignmentId}
          </p>

          <Link
            to={`/student-assignments/${assignment.assignmentId}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#105f5b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0c4d49] sm:w-auto"
          >
            {status === "todo" ? "Start Assignment" : "View Assignment"}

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
      </div>
    </article>
  );
}

// Reusable assignment filter component
function AssignmentFilters({
  searchQuery,
  setSearchQuery,
  classroomFilter,
  setClassroomFilter,
  statusFilter,
  setStatusFilter,
  classroomOptions,
  filteredCount,
  totalCount,
  hasActiveFilters,
  resetFilters,
}) {
  return (
    <section className={panelClass}>
      <h2 className="text-lg font-semibold text-[#183044]">
        Filter Assignments
      </h2>

      <p className="mt-1 text-sm text-[#546b7d]">
        Find activities by title, classroom, or status.
      </p>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {/* Search input */}
        <div>
          <label
            htmlFor="assignment-search"
            className="mb-2 block text-sm font-medium text-[#183044]"
          >
            Search
          </label>

          <input
            id="assignment-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search assignments..."
            className={inputClass}
          />
        </div>

        {/* Classroom filter */}
        <div>
          <label
            htmlFor="assignment-classroom"
            className="mb-2 block text-sm font-medium text-[#183044]"
          >
            Classroom
          </label>

          <select
            id="assignment-classroom"
            value={classroomFilter}
            onChange={(event) => setClassroomFilter(event.target.value)}
            className={inputClass}
          >
            <option value="all">All classrooms</option>

            {classroomOptions.map((classroom) => (
              <option key={classroom.id} value={String(classroom.id)}>
                {classroom.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status filter */}
        <div>
          <label
            htmlFor="assignment-status"
            className="mb-2 block text-sm font-medium text-[#183044]"
          >
            Status
          </label>

          <select
            id="assignment-status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className={inputClass}
          >
            <option value="all">All statuses</option>

            <option value="todo">To Do</option>

            <option value="submitted">Submitted</option>

            <option value="overdue">Overdue</option>
          </select>
        </div>
      </div>

      {/* Filter results and reset */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#dce5ea] pt-4">
        <p className="text-sm text-[#546b7d]" aria-live="polite">
          Showing {filteredCount} of {totalCount} assignments
        </p>

        <button
          type="button"
          onClick={resetFilters}
          disabled={!hasActiveFilters}
          className="rounded-lg border border-[#dce5ea] px-4 py-2 text-sm font-semibold text-[#105f5b] transition-colors hover:bg-[#e5f5ef] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset Filters
        </button>
      </div>
    </section>
  );
}

// Main My Assignments page
export default function StudentMyAssignments() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const studentId = Number(user?.user_id);

  const currentTime = useCurrentTime();

  // Assignment data states
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [classroomFilter, setClassroomFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Retrieve the current student's assignments
  useEffect(() => {
    let active = true;

    async function loadAssignments() {
      try {
        const records = await getStudentAssignments(studentId);

        if (!active) return;

        setAssignments(records);
        setError("");
      } catch (err) {
        if (!active) return;

        setAssignments([]);

        setError(err.message || "Unable to load your assignments.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAssignments();

    return () => {
      active = false;
    };
  }, [studentId]);

  // Derive assignment statuses using the current time
  const assignmentRecords = assignments.map((assignment) => ({
    ...assignment,
    status: getAssignmentStatus(assignment, currentTime),
  }));

  // Summary statistics
  const totalAssignments = assignmentRecords.length;

  const todoCount = assignmentRecords.filter(
    (assignment) => assignment.status === "todo",
  ).length;

  const submittedCount = assignmentRecords.filter(
    (assignment) => assignment.status === "submitted",
  ).length;

  const overdueCount = assignmentRecords.filter(
    (assignment) => assignment.status === "overdue",
  ).length;

  // Submission completion percentage
  const completionPercentage =
    totalAssignments > 0
      ? Math.round((submittedCount / totalAssignments) * 100)
      : 0;

  // Generate unique classroom options
  const classroomOptions = Array.from(
    new Map(
      assignmentRecords.map((assignment) => [
        String(assignment.classroomId),
        {
          id: assignment.classroomId,
          name: assignment.classroomName,
        },
      ]),
    ).values(),
  ).sort((a, b) => a.name.localeCompare(b.name));

  // Normalize search input
  const normalizedSearch = searchQuery.trim().toLowerCase();

  // Apply search and filters
  const filteredAssignments = assignmentRecords.filter((assignment) => {
    const searchableText =
      `${assignment.assignmentTitle} ${assignment.classroomName}`.toLowerCase();

    const matchesSearch = searchableText.includes(normalizedSearch);

    const matchesClassroom =
      classroomFilter === "all" ||
      String(assignment.classroomId) === classroomFilter;

    const matchesStatus =
      statusFilter === "all" || assignment.status === statusFilter;

    return matchesSearch && matchesClassroom && matchesStatus;
  });

  // Determine whether any filters are active
  const hasActiveFilters =
    searchQuery !== "" || classroomFilter !== "all" || statusFilter !== "all";

  // Restore default filters
  function resetFilters() {
    setSearchQuery("");
    setClassroomFilter("all");
    setStatusFilter("all");
  }

  return (
    <StudentLayout user={user}>
      <div className="space-y-6">
        {/* Page heading */}
        <section className="rounded-xl border border-[#cce7dd] bg-[#e5f5ef] p-5 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#105f5b]">
            Student Workspace
          </p>

          <h1 className="mt-2 text-2xl font-bold text-[#183044] sm:text-3xl">
            My Assignments
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#546b7d] sm:text-base">
            Manage your assigned activities, track deadlines, and complete
            academic work across your enrolled classrooms.
          </p>
        </section>

        {/* Assignment summary statistics */}
        {!loading && !error && (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AssignmentStatCard
              label="Total Assignments"
              value={totalAssignments}
              description="Activities across enrolled classrooms"
            />

            <AssignmentStatCard
              label="To Do"
              value={todoCount}
              description="Unsubmitted activities not yet overdue"
              variant="todo"
            />

            <AssignmentStatCard
              label="Submitted"
              value={submittedCount}
              description="Activities with submitted work"
              variant="submitted"
            />

            <AssignmentStatCard
              label="Overdue"
              value={overdueCount}
              description="Unsubmitted activities past their deadline"
              variant="overdue"
            />
          </section>
        )}

        {/* Assignment completion progress */}
        {!loading && !error && totalAssignments > 0 && (
          <section className={panelClass}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-[#183044]">
                  Submission Progress
                </h2>

                <p className="mt-1 text-sm text-[#546b7d]">
                  {submittedCount} of {totalAssignments} assignments submitted
                </p>
              </div>

              <p className="text-2xl font-bold text-[#105f5b]">
                {completionPercentage}%
              </p>
            </div>

            <div
              className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#e5edf0]"
              role="progressbar"
              aria-label="Assignment submission progress"
              aria-valuenow={completionPercentage}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-[#105f5b] transition-all duration-300"
                style={{
                  width: `${completionPercentage}%`,
                }}
              />
            </div>
          </section>
        )}

        {/* Information notice */}
        <section className="rounded-xl border border-blue-200 bg-blue-50 p-4 sm:p-5">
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
              <h2 className="text-sm font-semibold text-blue-900">
                Managing Your Assignments
              </h2>

              <p className="mt-1 text-sm leading-relaxed text-blue-800">
                This page displays assignments from your enrolled classrooms. To
                review submitted work, evaluation results, and feedback, visit
                My Submissions.
              </p>

              <Link
                to="/student-submissions"
                className="mt-2 inline-block text-sm font-semibold text-blue-800 underline underline-offset-2"
              >
                Go to My Submissions
              </Link>
            </div>
          </div>
        </section>

        {/* Assignment search and filters */}
        {!loading && !error && totalAssignments > 0 && (
          <AssignmentFilters
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            classroomFilter={classroomFilter}
            setClassroomFilter={setClassroomFilter}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            classroomOptions={classroomOptions}
            filteredCount={filteredAssignments.length}
            totalCount={totalAssignments}
            hasActiveFilters={hasActiveFilters}
            resetFilters={resetFilters}
          />
        )}

        {/* Assignment records */}
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[#183044]">
                Assignment Records
              </h2>

              <p className="mt-1 text-sm text-[#546b7d]">
                Activities from your enrolled classrooms.
              </p>
            </div>

            {!loading && !error && (
              <span className="rounded-full bg-[#e5f5ef] px-3 py-1 text-xs font-semibold text-[#105f5b]">
                {filteredAssignments.length}{" "}
                {filteredAssignments.length === 1
                  ? "assignment"
                  : "assignments"}
              </span>
            )}
          </div>

          {/* Loading state */}
          {loading ? (
            <div
              className={`${panelClass} flex flex-col items-center py-12`}
              role="status"
            >
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#dce5ea] border-t-[#105f5b]" />

              <p className="mt-4 text-sm text-[#546b7d]">
                Loading your assignments...
              </p>
            </div>
          ) : /* Error state */
          error ? (
            <div
              className="rounded-xl border border-red-200 bg-red-50 p-5"
              role="alert"
            >
              <h3 className="font-semibold text-red-800">
                Unable to load assignments
              </h3>

              <p className="mt-2 break-words text-sm text-red-700">{error}</p>
            </div>
          ) : /* Empty assignment state */
          assignmentRecords.length === 0 ? (
            <div
              className={`${panelClass} flex flex-col items-center py-12 text-center`}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e5f5ef] text-[#105f5b]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-7 w-7"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <rect x="5" y="3" width="14" height="18" rx="2" />

                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 8h6m-6 4h6m-6 4h4"
                  />
                </svg>
              </div>

              <h3 className="mt-4 text-lg font-semibold text-[#183044]">
                No assignments yet
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#546b7d]">
                Assignments will appear here when teachers publish activities in
                your enrolled classrooms.
              </p>

              <Link
                to="/student-classrooms"
                className="mt-5 rounded-lg bg-[#105f5b] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0c4d49]"
              >
                Browse Classrooms
              </Link>
            </div>
          ) : /* No matching assignments */
          filteredAssignments.length === 0 ? (
            <div
              className={`${panelClass} flex flex-col items-center py-12 text-center`}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e5f5ef] text-[#105f5b]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-7 w-7"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />

                  <path strokeLinecap="round" d="m16 16 5 5" />
                </svg>
              </div>

              <h3 className="mt-4 text-lg font-semibold text-[#183044]">
                No matching assignments
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#546b7d]">
                Try changing your search or selected filters to find the
                assignment you are looking for.
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-lg border border-[#105f5b] px-5 py-2.5 text-sm font-semibold text-[#105f5b] transition-colors hover:bg-[#e5f5ef]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            /* Assignment records grid */
            <div className="grid gap-4 xl:grid-cols-2">
              {filteredAssignments.map((assignment) => (
                <AssignmentCard
                  key={assignment.assignmentId}
                  assignment={assignment}
                  status={assignment.status}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </StudentLayout>
  );
}
