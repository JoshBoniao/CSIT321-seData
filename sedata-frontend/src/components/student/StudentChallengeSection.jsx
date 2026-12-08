import { useEffect, useRef, useState } from "react";
import {
  getChallengesBySubmission,
  raiseChallenge,
} from "../../api/challenges";

const panelClass = "rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6";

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

function getStatus(challenge) {
  return String(challenge.status || "UNKNOWN")
    .trim()
    .toUpperCase();
}

function ChallengeHistoryCard({ challenge }) {
  const status = getStatus(challenge);

  const statusConfig = {
    PENDING: {
      label: "Pending Review",
      style: "bg-amber-100 text-amber-700",
    },
    APPROVED: {
      label: "Approved",
      style: "bg-emerald-100 text-emerald-700",
    },
    REJECTED: {
      label: "Rejected",
      style: "bg-red-100 text-red-700",
    },
  };

  const config = statusConfig[status] || {
    label: "Unknown Status",
    style: "bg-slate-100 text-slate-600",
  };

  return (
    <article className="rounded-lg border border-[#dce5ea] bg-[#f8fafc] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#183044]">
          Challenge #{challenge.id}
        </p>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${config.style}`}
        >
          {config.label}
        </span>
      </div>

      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#183044]">
        {challenge.reason || "No reason available."}
      </p>

      <p className="mt-3 text-xs text-[#546b7d]">
        Submitted on {formatDate(challenge.created_at)}
      </p>
    </article>
  );
}

export default function StudentChallengeSection({
  submissionId,
  evaluation,
  latestScore,
}) {
  const [challenges, setChallenges] = useState([]);
  const [reason, setReason] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");

  const requestInProgress = useRef(false);

  // Retrieve existing challenges for this submission.
  useEffect(() => {
    let active = true;

    async function loadChallenges() {
      try {
        const data = await getChallengesBySubmission(submissionId);

        if (!Array.isArray(data)) {
          throw new Error("The server returned unexpected challenge data.");
        }

        if (active) {
          setChallenges(data);
          setLoadError("");
        }
      } catch (err) {
        if (active) {
          setLoadError(err.message || "Unable to load challenges.");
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
  }, [submissionId]);

  // Determine whether a new challenge is allowed.
  const hasPendingChallenge = challenges.some(
    (challenge) => getStatus(challenge) === "PENDING",
  );

  const hasApprovedChallenge = challenges.some(
    (challenge) => getStatus(challenge) === "APPROVED",
  );

  const hasUnknownStatus = challenges.some(
    (challenge) =>
      !["PENDING", "APPROVED", "REJECTED"].includes(getStatus(challenge)),
  );

  const hasEvaluation = evaluation?.ai_score != null;

  const isFinalized = latestScore?.final_score != null;

  const canRaiseChallenge =
    !loading &&
    !loadError &&
    hasEvaluation &&
    !isFinalized &&
    !hasPendingChallenge &&
    !hasApprovedChallenge &&
    !hasUnknownStatus;

  const sortedChallenges = [...challenges].sort(
    (a, b) =>
      (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0) ||
      Number(b.id) - Number(a.id),
  );

  // Explain why the form is unavailable.
  let unavailableMessage = "";

  if (isFinalized) {
    unavailableMessage = "This grade has already been finalized.";
  } else if (hasPendingChallenge) {
    unavailableMessage =
      "You already have a pending challenge awaiting teacher review.";
  } else if (hasApprovedChallenge) {
    unavailableMessage =
      "Your challenge has already been approved. Please wait for grade finalization.";
  } else if (hasUnknownStatus) {
    unavailableMessage =
      "An existing challenge has an unrecognized status. Please contact your teacher.";
  } else if (!hasEvaluation) {
    unavailableMessage =
      "You can raise a challenge once your AI evaluation becomes available.";
  }

  // Submit a new challenge.
  async function handleSubmit(event) {
    event.preventDefault();

    if (requestInProgress.current) return;

    setSubmitError("");
    setSubmitSuccess("");

    if (!canRaiseChallenge) {
      setSubmitError("A challenge cannot be submitted at this time.");
      return;
    }

    const trimmedReason = reason.trim();

    if (!trimmedReason) {
      setSubmitError("Please provide a reason for your challenge.");
      return;
    }

    requestInProgress.current = true;
    setSubmitting(true);

    try {
      const savedChallenge = await raiseChallenge({
        submission_id: Number(submissionId),
        reason: trimmedReason,
      });

      if (!savedChallenge || savedChallenge.id == null) {
        throw new Error(
          "The challenge response could not be confirmed. Refresh the page before trying again.",
        );
      }

      setChallenges((previous) => [
        savedChallenge,
        ...previous.filter(
          (item) => Number(item.id) !== Number(savedChallenge.id),
        ),
      ]);

      setReason("");

      setSubmitSuccess(
        "Your challenge was submitted successfully and is awaiting teacher review.",
      );
    } catch (err) {
      setSubmitError(err.message || "Unable to submit your challenge.");
    } finally {
      requestInProgress.current = false;
      setSubmitting(false);
    }
  }

  return (
    <section className={panelClass}>
      <h2 className="text-lg font-semibold text-[#183044]">
        Challenge Evaluation
      </h2>

      <p className="mt-2 text-sm leading-relaxed text-[#546b7d]">
        Request a teacher review if you believe your AI evaluation does not
        accurately reflect your submitted work.
      </p>

      {loading ? (
        <p role="status" className="mt-4 text-sm text-[#546b7d]">
          Loading challenge information...
        </p>
      ) : loadError ? (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4"
        >
          <p className="text-sm font-medium text-red-700">
            Unable to load challenge information
          </p>

          <p className="mt-2 break-words text-sm text-red-600">{loadError}</p>

          <p className="mt-2 text-xs text-red-600">
            Refresh the page before submitting a challenge.
          </p>
        </div>
      ) : (
        <>
          {/* Submission feedback */}
          {submitSuccess && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
            >
              {submitSuccess}
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {submitError}
            </div>
          )}

          {/* Challenge submission form */}
          {canRaiseChallenge ? (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="rounded-lg bg-[#f4f7f9] p-4">
                <p className="text-xs text-[#546b7d]">
                  Current AI Evaluation Score
                </p>

                <p className="mt-1 text-2xl font-bold text-[#105f5b]">
                  {evaluation.ai_score}
                </p>
              </div>

              <div>
                <label
                  htmlFor="challenge-reason"
                  className="mb-2 block text-sm font-medium text-[#183044]"
                >
                  Reason for challenging this score *
                </label>

                <textarea
                  id="challenge-reason"
                  name="reason"
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  disabled={submitting}
                  required
                  rows={5}
                  placeholder="Explain why you believe your score should be reviewed..."
                  className="w-full resize-y rounded-lg border border-[#dce5ea] bg-white px-3 py-3 text-sm text-[#183044] outline-none focus:border-[#105f5b] focus:ring-2 focus:ring-[#105f5b]/10 disabled:bg-slate-100"
                />

                <p className="mt-1 text-xs text-[#546b7d]">
                  {reason.trim().length} characters entered
                </p>
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                <p className="text-sm leading-relaxed text-amber-800">
                  Your challenge will be reviewed by your teacher. Submitting a
                  challenge does not automatically change your grade.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting || !reason.trim()}
                className="w-full rounded-lg bg-[#105f5b] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0b4946] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {submitting ? "Submitting Challenge..." : "Submit Challenge"}
              </button>
            </form>
          ) : (
            <div className="mt-4 rounded-lg border border-[#dce5ea] bg-[#f8fafc] p-4">
              <p className="text-sm leading-relaxed text-[#546b7d]">
                {unavailableMessage ||
                  "Challenge submission is currently unavailable."}
              </p>
            </div>
          )}

          {/* Existing challenge history */}
          <div className="mt-6 border-t border-[#dce5ea] pt-5">
            <h3 className="text-sm font-semibold text-[#183044]">
              Challenge History
            </h3>

            {sortedChallenges.length === 0 ? (
              <p className="mt-3 text-sm text-[#546b7d]">
                No challenges have been submitted for this evaluation.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {sortedChallenges.map((challenge) => (
                  <ChallengeHistoryCard
                    key={challenge.id}
                    challenge={challenge}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
