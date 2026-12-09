import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import StudentLayout from "../../components/student/StudentLayout";
import useCurrentTime from "../../hooks/useCurrentTime";

import {
  getStudentPrivacyData,
  getRetentionStatus,
} from "../../services/studentPrivacyService";

import { createDeletionRequest } from "../../api/deletionRequests";

const panelClass = "rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6";

const buttonClass =
  "rounded-lg border border-[#dce5ea] px-4 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

// Format stored privacy dates.
function formatDate(value) {
  if (!value) return "Not recorded";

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

// Reusable privacy statistics card.
function PrivacyStatCard({ label, value, description, variant = "default" }) {
  const variants = {
    default: "text-[#105f5b]",
    warning: "text-amber-700",
    success: "text-emerald-700",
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

// Display the submission retention status.
function RetentionBadge({ status }) {
  const statuses = {
    active: {
      label: "Active retention",
      style: "bg-emerald-100 text-emerald-700",
    },

    "awaiting-finalization": {
      label: "Awaiting finalization",
      style: "bg-slate-100 text-slate-600",
    },

    expired: {
      label: "Retention expired",
      style: "bg-red-100 text-red-700",
    },

    "deletion-requested": {
      label: "Deletion requested",
      style: "bg-amber-100 text-amber-700",
    },

    unknown: {
      label: "Unknown retention",
      style: "bg-slate-100 text-slate-600",
    },
  };

  const config = statuses[status] || statuses.unknown;

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${config.style}`}
    >
      {config.label}
    </span>
  );
}

// Display one stored submission.
function StoredSubmissionCard({
  submission,
  currentTime,
  requestsAvailable,
  requesting,
  onRequest,
}) {
  const status = getRetentionStatus(submission, currentTime);

  const hasRequest = submission.deletionRequestId != null;

  return (
    <article className="rounded-xl border border-[#dce5ea] p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link
            to={`/student-assignments/${submission.assignmentId}`}
            className="break-words text-base font-semibold text-[#105f5b] hover:underline"
          >
            {submission.assignmentTitle}
          </Link>

          <p className="mt-1 text-sm text-[#546b7d]">
            {submission.classroomName}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <RetentionBadge status={status} />

            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                submission.consentAt
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {submission.consentAt
                ? "Consent recorded"
                : "No recorded consent"}
            </span>
          </div>
        </div>

        {hasRequest ? (
          <span className="text-sm font-medium text-amber-700">
            {submission.deletionRequestStatus === "PENDING"
              ? "Pending teacher approval"
              : "Request already recorded"}
          </span>
        ) : (
          <button
            type="button"
            disabled={!requestsAvailable || requesting}
            onClick={() => onRequest(submission)}
            className={`${buttonClass} shrink-0 text-red-700 hover:border-red-200 hover:bg-red-50`}
          >
            {requesting ? "Requesting..." : "Request deletion"}
          </button>
        )}
      </div>

      <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-[#e8eef2] pt-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium text-[#546b7d]">Submitted on</dt>

          <dd className="mt-1 text-sm text-[#183044]">
            {formatDate(submission.submittedAt)}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-[#546b7d]">
            Consent recorded
          </dt>

          <dd className="mt-1 text-sm text-[#183044]">
            {formatDate(submission.consentAt)}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-[#546b7d]">
            Current assignment retention policy
          </dt>

          <dd className="mt-1 text-sm text-[#183044]">
            {submission.retentionDays != null
              ? `${submission.retentionDays} days after grade finalization`
              : "Not available"}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-[#546b7d]">
            Retention deadline
          </dt>

          <dd className="mt-1 text-sm text-[#183044]">
            {submission.deleteAfter
              ? formatDate(submission.deleteAfter)
              : "Not yet recorded"}
          </dd>
        </div>
      </dl>

      {submission.attachmentName && (
        <div className="mt-4 rounded-lg bg-[#f5f8fa] p-3">
          <p className="text-xs font-medium text-[#546b7d]">
            Stored attachment
          </p>

          <p className="mt-1 break-all text-sm text-[#183044]">
            {submission.attachmentName}
          </p>
        </div>
      )}

      {status === "expired" && (
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
          The retention deadline has passed. This submission is still stored
          until deletion is processed.
        </p>
      )}

      {submission.deletionRequestedAt && (
        <p className="mt-4 text-xs text-[#546b7d]">
          Deletion requested on {formatDate(submission.deletionRequestedAt)}
        </p>
      )}
    </article>
  );
}

// Display pending requests and completed receipts.
function DeletionRequestCard({ request }) {
  const completed = request.status === "COMPLETED";

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-[#dce5ea] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h3 className="break-words font-semibold text-[#183044]">
          {request.assignmentTitle}
        </h3>

        <p className="mt-1 text-sm text-[#546b7d]">{request.classroomName}</p>

        <p className="mt-2 text-xs text-[#546b7d]">
          Requested: {formatDate(request.requestedAt)}
        </p>

        {completed && (
          <p className="mt-1 text-xs text-[#546b7d]">
            Deleted: {formatDate(request.processedAt)}
          </p>
        )}
      </div>

      <span
        className={`self-start rounded-full px-3 py-1 text-xs font-medium sm:shrink-0 ${
          completed
            ? "bg-emerald-100 text-emerald-700"
            : "bg-amber-100 text-amber-700"
        }`}
      >
        {completed ? "Completed" : "Pending approval"}
      </span>
    </article>
  );
}

// Main student data privacy page.
export default function StudentDataPrivacy() {
  const currentTime = useCurrentTime();

  const [studentId] = useState(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");

      return Number(user?.user_id);
    } catch {
      return 0;
    }
  });

  const [storedSubmissions, setStoredSubmissions] = useState([]);

  const [deletionRequests, setDeletionRequests] = useState([]);

  const [requestsAvailable, setRequestsAvailable] = useState(false);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [actionError, setActionError] = useState("");

  const [success, setSuccess] = useState("");

  const [requestingId, setRequestingId] = useState(null);

  const [reloadKey, setReloadKey] = useState(0);

  const requestLock = useRef(false);

  // Load student privacy records.
  useEffect(() => {
    let active = true;

    getStudentPrivacyData(studentId)
      .then((data) => {
        if (!active) return;

        setStoredSubmissions(data.storedSubmissions);

        setDeletionRequests(data.deletionRequests);

        setRequestsAvailable(data.deletionRequestsAvailable);

        setError("");
      })
      .catch((err) => {
        if (!active) return;

        setError(err.message || "Unable to load privacy records.");
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [studentId, reloadKey]);

  // Refresh privacy records.
  function handleRefresh() {
    setLoading(true);
    setError("");
    setActionError("");
    setReloadKey((previous) => previous + 1);
  }

  // Create a deletion request.
  async function handleRequestDeletion(submission) {
    if (
      requestLock.current ||
      !requestsAvailable ||
      submission.deletionRequestId != null
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Request deletion of "${submission.assignmentTitle}"?\n\n` +
        "If approved, your submission, attachment, " +
        "associated grades, challenges, consent record, " +
        "and AI feedback will be permanently removed.",
    );

    if (!confirmed) return;

    requestLock.current = true;

    setRequestingId(submission.submissionId);
    setActionError("");
    setSuccess("");

    try {
      await createDeletionRequest({
        submissionId: submission.submissionId,
        studentId,
      });

      setSuccess("Your deletion request was submitted successfully.");

      handleRefresh();
    } catch (err) {
      setActionError(err.message || "Unable to create deletion request.");
    } finally {
      requestLock.current = false;
      setRequestingId(null);
    }
  }

  const pendingRequests = deletionRequests.filter(
    (request) => request.status === "PENDING",
  );

  const completedRequests = deletionRequests.filter(
    (request) => request.status === "COMPLETED",
  );

  return (
    <StudentLayout>
      <div className="space-y-6">
        {/* Page heading */}
        <section className="rounded-2xl border border-[#cfe4df] bg-[#e5f3ef] p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#105f5b]">
            Privacy and Data Management
          </p>

          <h1 className="mt-2 text-2xl font-bold text-[#183044] sm:text-3xl">
            Data Privacy
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#546b7d]">
            Review your recorded consent, retention dates, and deletion
            requests.
          </p>
        </section>

        {/* Loading state */}
        {loading ? (
          <section className={panelClass}>
            <p className="text-sm text-[#546b7d]">
              Loading your privacy records...
            </p>
          </section>
        ) : error ? (
          /* Error state */
          <section className={panelClass}>
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className={`${buttonClass} mt-4 text-[#105f5b]`}
            >
              Try again
            </button>
          </section>
        ) : (
          <>
            {/* Privacy summary */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <PrivacyStatCard
                label="Stored submissions"
                value={storedSubmissions.length}
                description="Submissions currently stored"
              />

              <PrivacyStatCard
                label="Pending requests"
                value={requestsAvailable ? pendingRequests.length : "—"}
                description="Awaiting teacher approval"
                variant="warning"
              />

              <PrivacyStatCard
                label="Completed requests"
                value={requestsAvailable ? completedRequests.length : "—"}
                description="Processed deletion requests"
                variant="success"
              />
            </section>

            {/* API availability notice */}
            {!requestsAvailable && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-semibold text-amber-800">
                  Deletion requests are unavailable
                </p>

                <p className="mt-1 text-sm text-amber-700">
                  You can review your stored submissions, but deletion actions
                  and request history are currently unavailable.
                </p>
              </div>
            )}

            {/* Action feedback */}
            {actionError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {actionError}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
              >
                {success}
              </div>
            )}

            {/* Stored submissions */}
            <section className={panelClass}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-[#183044]">
                    Stored submissions
                  </h2>

                  <p className="mt-1 text-sm text-[#546b7d]">
                    Review your stored assessment data.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={requestingId !== null}
                  className={`${buttonClass} text-[#105f5b] hover:bg-[#f5f8fa]`}
                >
                  Refresh
                </button>
              </div>

              {storedSubmissions.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-[#dce5ea] p-8 text-center">
                  <p className="font-medium text-[#183044]">
                    No stored submissions
                  </p>

                  <p className="mt-2 text-sm text-[#546b7d]">
                    Your submitted assessment data will appear here.
                  </p>

                  <Link
                    to="/student-assignments"
                    className="mt-4 inline-flex text-sm font-medium text-[#105f5b] hover:underline"
                  >
                    View my assignments
                  </Link>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {storedSubmissions.map((submission) => (
                    <StoredSubmissionCard
                      key={submission.submissionId}
                      submission={submission}
                      currentTime={currentTime}
                      requestsAvailable={requestsAvailable}
                      requesting={requestingId !== null}
                      onRequest={handleRequestDeletion}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Pending deletion requests */}
            {requestsAvailable && (
              <section className={panelClass}>
                <h2 className="text-lg font-semibold text-[#183044]">
                  Pending deletion requests
                </h2>

                <p className="mt-1 text-sm text-[#546b7d]">
                  Requests awaiting teacher approval.
                </p>

                {pendingRequests.length === 0 ? (
                  <p className="mt-5 rounded-lg bg-[#f5f8fa] p-4 text-sm text-[#546b7d]">
                    No pending deletion requests.
                  </p>
                ) : (
                  <div className="mt-5 space-y-3">
                    {pendingRequests.map((request) => (
                      <DeletionRequestCard
                        key={request.requestId}
                        request={request}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Completed deletion receipts */}
            {requestsAvailable && (
              <section className={panelClass}>
                <h2 className="text-lg font-semibold text-[#183044]">
                  Completed requests
                </h2>

                <p className="mt-1 text-sm text-[#546b7d]">
                  Receipts for processed deletion requests.
                </p>

                {completedRequests.length === 0 ? (
                  <p className="mt-5 rounded-lg bg-[#f5f8fa] p-4 text-sm text-[#546b7d]">
                    No completed deletion requests.
                  </p>
                ) : (
                  <div className="mt-5 space-y-3">
                    {completedRequests.map((request) => (
                      <DeletionRequestCard
                        key={request.requestId}
                        request={request}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Privacy information */}
            <section className="rounded-xl border border-[#cfe4df] bg-[#edf7f4] p-5">
              <h2 className="font-semibold text-[#105f5b]">
                About your assessment data
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-[#546b7d]">
                Your submitted work is stored for academic assessment. AI evaluation
                sends written and extracted attachment text to Gemini after removing
                known identifiers and omitting filenames. When the retention period expires,
                the system removes the submission, its attachments, feedback, challenges, and score history. Retention
                deadlines are calculated after grade finalization. You may
                request deletion of your stored submissions, subject to teacher
                approval.
              </p>

              <p className="mt-2 text-sm leading-relaxed text-[#546b7d]">
                Completed deletion receipts remain available as records of
                processed requests.
              </p>
            </section>
          </>
        )}
      </div>
    </StudentLayout>
  );
}
