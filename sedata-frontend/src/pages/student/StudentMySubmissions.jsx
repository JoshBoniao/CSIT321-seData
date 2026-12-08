import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import StudentLayout from "../../components/student/StudentLayout";
import { getSubmissions } from "../../api/submissions";
import { getAssignments } from "../../api/assignments";
import { getClassrooms } from "../../services/classroomService";
import { getEvaluations } from "../../api/evaluations";

const panelClass = "rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6";

function formatDate(value) {
  if (!value) return "Date unavailable";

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

function formatFileSize(value) {
  if (value == null) {
    return "Size unavailable";
  }

  const bytes = Number(value);

  if (!Number.isFinite(bytes) || bytes < 0) {
    return "Size unavailable";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function StatCard({ label, value, description }) {
  return (
    <article className={panelClass}>
      <p className="text-sm font-medium text-[#546b7d]">{label}</p>

      <p className="mt-2 text-3xl font-bold text-[#105f5b]">{value}</p>

      <p className="mt-2 text-xs text-[#546b7d]">{description}</p>
    </article>
  );
}

function SubmissionCard({ submission }) {
  const evaluated = Boolean(submission.evaluation);

  return (
    <article className="rounded-lg border border-[#dce5ea] bg-[#f8fafc] p-4 transition-colors hover:border-[#105f5b] sm:p-5">
      {/* Assignment information */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words font-semibold text-[#105f5b]">
            {submission.assignmentTitle}
          </h3>

          <p className="mt-1 text-sm text-[#546b7d]">
            {submission.classroomName}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            evaluated
              ? "bg-[#e1f2ed] text-[#105f5b]"
              : "bg-[#e1edf7] text-[#315b80]"
          }`}
        >
          {evaluated ? "AI evaluated" : "Awaiting evaluation"}
        </span>
      </div>

      {/* Submission information */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold text-[#183044]">Submitted on</p>

          <p className="mt-1 text-sm text-[#546b7d]">
            {formatDate(submission.submitted_at)}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold text-[#183044]">
            Submission type
          </p>

          <p className="mt-1 text-sm text-[#546b7d]">
            {submission.attachment_name
              ? submission.content?.trim()
                ? "Written response and attachment"
                : "File attachment"
              : "Written response"}
          </p>
        </div>
      </div>

      {/* Written response preview */}
      {submission.content?.trim() && (
        <div className="mt-4 rounded-lg border border-[#dce5ea] bg-white p-3">
          <p className="text-xs font-semibold text-[#183044]">
            Response preview
          </p>

          <p className="mt-2 line-clamp-2 whitespace-pre-wrap break-words text-sm text-[#546b7d]">
            {submission.content}
          </p>
        </div>
      )}

      {/* Attachment information */}
      {submission.attachment_name && (
        <div className="mt-4 rounded-lg border border-[#dce5ea] bg-white p-4">
          <p className="mb-3 text-xs font-semibold text-[#183044]">
            Submitted attachment
          </p>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#e1f2ed]">
              <span aria-hidden="true" className="text-2xl">
                📄
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className="break-all text-sm font-semibold text-[#105f5b]">
                {submission.attachment_name}
              </p>

              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#546b7d]">
                  {formatFileSize(submission.attachment_size)}
                </span>

                <span className="rounded bg-[#e1edf7] px-2 py-0.5 text-xs font-medium text-[#315b80]">
                  {submission.attachment_name.split(".").pop().toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Evaluation information */}
      {evaluated ? (
        <div className="mt-4 rounded-lg border border-[#b9dfd0] bg-[#e1f2ed] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#105f5b]">
                AI evaluation available
              </p>

              <p className="mt-1 text-xs text-[#546b7d]">
                Evaluated on {formatDate(submission.evaluation.evaluated_at)}
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs font-medium text-[#105f5b]">AI score</p>

              <p className="text-2xl font-bold text-[#105f5b]">
                {submission.evaluation.ai_score ?? "N/A"}
              </p>
            </div>
          </div>

          <p className="mt-3 border-t border-[#b9dfd0] pt-3 text-xs text-[#546b7d]">
            This AI-generated score is not necessarily your finalized grade.
          </p>
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-[#dce5ea] bg-[#e1edf7] p-3">
          <p className="text-sm font-semibold text-[#315b80]">
            Awaiting AI evaluation
          </p>

          <p className="mt-1 text-xs text-[#546b7d]">
            No AI evaluation result is available for this submission yet.
          </p>
        </div>
      )}

      {/* Data retention information */}
      {submission.delete_after && (
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-[#dce5ea] bg-white p-3">
          <span aria-hidden="true" className="shrink-0 text-lg">
            ◇
          </span>

          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#183044]">
              Data retention
            </p>

            <p className="mt-1 text-xs text-[#546b7d]">
              Retention deadline: {formatDate(submission.delete_after)}
            </p>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#dce5ea] pt-4">
        <span className="text-xs text-[#546b7d]">
          Submission #{submission.id}
        </span>

        <div className="flex flex-wrap items-center gap-3">
          {submission.assignmentAvailable && (
            <Link
              to={`/student-assignments/${submission.assignment_id}`}
              className="text-sm font-semibold text-[#105f5b] hover:underline"
            >
              View Assignment
            </Link>
          )}

          <Link
            to={`/student-evaluations/${submission.id}`}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#105f5b] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0b4946]"
          >
            View Evaluation
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function StudentMySubmissions() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const studentId = Number(user.user_id);

  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [classroomFilter, setClassroomFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let active = true;

    async function loadSubmissions() {
      setLoading(true);
      setError("");
      setSubmissions([]);

      try {
        if (!Number.isInteger(studentId) || studentId <= 0) {
          throw new Error("Unable to identify the current student.");
        }

        const [submissionData, assignmentData, classroomData, evaluationData] =
          await Promise.all([
            getSubmissions(),
            getAssignments(),
            getClassrooms(),
            getEvaluations(),
          ]);

        if (
          !Array.isArray(submissionData) ||
          !Array.isArray(assignmentData) ||
          !Array.isArray(classroomData) ||
          !Array.isArray(evaluationData)
        ) {
          throw new Error("The server returned unexpected data.");
        }

        // Create lookup maps for related records.
        const assignmentMap = new Map(
          assignmentData.map((assignment) => [
            Number(assignment.id),
            assignment,
          ]),
        );

        const classroomMap = new Map(
          classroomData.map((classroom) => [Number(classroom.id), classroom]),
        );

        const evaluationMap = new Map(
          evaluationData.map((evaluation) => [
            Number(evaluation.submission_id),
            evaluation,
          ]),
        );

        // Only display the current student's submissions.
        const studentSubmissions = submissionData
          .filter((submission) => Number(submission.student_id) === studentId)
          .map((submission) => {
            const assignment = assignmentMap.get(
              Number(submission.assignment_id),
            );

            const classroom = classroomMap.get(Number(assignment?.classroomId));

            const evaluation = evaluationMap.get(Number(submission.id));

            return {
              ...submission,
              assignmentTitle: assignment?.title || "Assignment unavailable",
              classroomName: classroom?.name || "Classroom unavailable",
              assignmentAvailable: Boolean(assignment),
              classroomId: classroom?.id || null,
              evaluation: evaluation || null,
            };
          })
          .sort(
            (a, b) =>
              (Date.parse(b.submitted_at) || 0) -
              (Date.parse(a.submitted_at) || 0),
          );

        if (active) {
          setSubmissions(studentSubmissions);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load submissions.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadSubmissions();

    return () => {
      active = false;
    };
  }, [studentId]);

  const totalSubmissions = submissions.length;

  const evaluatedCount = submissions.filter((submission) =>
    Boolean(submission.evaluation),
  ).length;

  const pendingCount = totalSubmissions - evaluatedCount;

  const classroomOptions = Array.from(
    new Map(
      submissions
        .filter((submission) => submission.classroomId != null)
        .map((submission) => [
          String(submission.classroomId),
          {
            id: String(submission.classroomId),
            name: submission.classroomName,
          },
        ]),
    ).values(),
  ).sort((a, b) => a.name.localeCompare(b.name));

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredSubmissions = submissions.filter((submission) => {
    const searchableFields = [
      submission.assignmentTitle,
      submission.classroomName,
      submission.attachment_name,
      submission.content,
    ];

    const matchesSearch = searchableFields.some((field) =>
      String(field || "")
        .toLowerCase()
        .includes(normalizedQuery),
    );

    const matchesClassroom =
      classroomFilter === "all" ||
      String(submission.classroomId) === classroomFilter;

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "evaluated" && Boolean(submission.evaluation)) ||
      (statusFilter === "pending" && !submission.evaluation);

    return matchesSearch && matchesClassroom && matchesStatus;
  });

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    classroomFilter !== "all" ||
    statusFilter !== "all";

  function resetFilters() {
    setSearchQuery("");
    setClassroomFilter("all");
    setStatusFilter("all");
  }

  return (
    <StudentLayout user={user}>
      {/* Page heading */}
      <section className="rounded-xl bg-[#105f5b] p-5 text-white sm:p-7">
        <p className="text-sm font-medium text-[#ccebe2]">Student Workspace</p>

        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">My Submissions</h1>

        <p className="mt-2 max-w-2xl text-sm text-[#ccebe2]">
          Track your submitted work, review your responses, and monitor your
          evaluation progress.
        </p>
      </section>

      {/* Loading state */}
      {loading && (
        <section className={`${panelClass} mt-6`}>
          <p role="status" className="text-sm text-[#546b7d]">
            Loading your submissions...
          </p>
        </section>
      )}

      {/* Error state */}
      {!loading && error && (
        <section className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5">
          <h2 className="font-semibold text-red-700">
            Unable to load submissions
          </h2>

          <p role="alert" className="mt-2 break-words text-sm text-red-600">
            {error}
          </p>
        </section>
      )}

      {!loading && !error && (
        <>
          {/* Summary statistics */}
          <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              label="Total submissions"
              value={totalSubmissions}
              description="All your submitted assignments"
            />

            <StatCard
              label="Awaiting evaluation"
              value={pendingCount}
              description="Submissions without an AI evaluation"
            />

            <StatCard
              label="AI evaluated"
              value={evaluatedCount}
              description="Submissions with AI assessment results"
            />
          </section>

          {/* Submission list */}
          <section className={`${panelClass} mt-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#183044]">
                  Submission history
                </h2>

                <p className="mt-1 text-sm text-[#546b7d]">
                  Review your previously submitted work.
                </p>
              </div>

              <span className="rounded-full bg-[#e1f2ed] px-3 py-1 text-xs font-semibold text-[#105f5b]">
                {totalSubmissions} submissions
              </span>
            </div>

            {/* Search and filtering */}
            {submissions.length > 0 && (
              <div className="mt-6 rounded-lg border border-[#dce5ea] bg-[#f8fafc] p-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {/* Search input */}
                  <div>
                    <label
                      htmlFor="submission-search"
                      className="mb-2 block text-sm font-semibold text-[#183044]"
                    >
                      Search submissions
                    </label>

                    <input
                      id="submission-search"
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search your submissions..."
                      className="w-full rounded-lg border border-[#dce5ea] bg-white px-3 py-2.5 text-sm text-[#183044] outline-none focus:border-[#105f5b] focus:ring-1 focus:ring-[#105f5b]"
                    />
                  </div>

                  {/* Classroom filter */}
                  <div>
                    <label
                      htmlFor="classroom-filter"
                      className="mb-2 block text-sm font-semibold text-[#183044]"
                    >
                      Classroom
                    </label>

                    <select
                      id="classroom-filter"
                      value={classroomFilter}
                      onChange={(event) =>
                        setClassroomFilter(event.target.value)
                      }
                      className="w-full rounded-lg border border-[#dce5ea] bg-white px-3 py-2.5 text-sm text-[#183044] outline-none focus:border-[#105f5b] focus:ring-1 focus:ring-[#105f5b]"
                    >
                      <option value="all">All classrooms</option>

                      {classroomOptions.map((classroom) => (
                        <option key={classroom.id} value={classroom.id}>
                          {classroom.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Evaluation status filter */}
                  <div>
                    <label
                      htmlFor="status-filter"
                      className="mb-2 block text-sm font-semibold text-[#183044]"
                    >
                      Evaluation status
                    </label>

                    <select
                      id="status-filter"
                      value={statusFilter}
                      onChange={(event) => setStatusFilter(event.target.value)}
                      className="w-full rounded-lg border border-[#dce5ea] bg-white px-3 py-2.5 text-sm text-[#183044] outline-none focus:border-[#105f5b] focus:ring-1 focus:ring-[#105f5b]"
                    >
                      <option value="all">All statuses</option>

                      <option value="pending">Awaiting evaluation</option>

                      <option value="evaluated">AI evaluated</option>
                    </select>
                  </div>
                </div>

                {/* Filter results */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p aria-live="polite" className="text-xs text-[#546b7d]">
                    Showing {filteredSubmissions.length} of {totalSubmissions}{" "}
                    submissions
                  </p>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-sm font-semibold text-[#105f5b] hover:underline"
                    >
                      Reset filters
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Empty state */}
            {submissions.length === 0 ? (
              <div className="mt-6 rounded-lg border border-dashed border-[#dce5ea] bg-[#f8fafc] p-8 text-center">
                <span aria-hidden="true" className="text-4xl">
                  📄
                </span>

                <h3 className="mt-3 font-semibold text-[#183044]">
                  No submissions yet
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm text-[#546b7d]">
                  Your submitted assignments will appear here once you complete
                  and submit your work.
                </p>

                <Link
                  to="/student-classrooms"
                  className="mt-5 inline-block rounded-lg bg-[#105f5b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c4d49]"
                >
                  Browse my classrooms
                </Link>
              </div>
            ) : filteredSubmissions.length === 0 ? (
              <div className="mt-6 rounded-lg border border-dashed border-[#dce5ea] bg-[#f8fafc] p-8 text-center">
                <span aria-hidden="true" className="text-4xl">
                  🔍
                </span>

                <h3 className="mt-3 font-semibold text-[#183044]">
                  No matching submissions
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm text-[#546b7d]">
                  Try changing your search query or selecting different filters.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 rounded-lg bg-[#105f5b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c4d49]"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {filteredSubmissions.map((submission) => (
                  <SubmissionCard key={submission.id} submission={submission} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </StudentLayout>
  );
}
