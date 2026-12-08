import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import StudentLayout from "../../components/student/StudentLayout";
import { getSubmissionById } from "../../api/submissions";
import { getAssignments } from "../../api/assignments";
import { getClassrooms } from "../../services/classroomService";
import { getEvaluationBySubmissionId } from "../../api/evaluations";
import StudentChallengeSection from "../../components/student/StudentChallengeSection";
import {
  getScoreHistoryBySubmissionId,
  latestScoreFor,
} from "../../api/scoreHistory";
import { getRubrics } from "../../api/rubrics";
import { getRubricCriteria } from "../../api/rubricCriteria";

const panelClass = "rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6";

function formatDate(value) {
  if (!value) return "Not available";

  return new Date(value).toLocaleString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Evaluation Overview Component
function EvaluationOverview({ evaluation, latestScore, totalPoints }) {
  const status = latestScore
    ? "Finalized"
    : evaluation
      ? "AI Evaluated"
      : "Awaiting Evaluation";

  return (
    <section className={panelClass}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-800">
          Evaluation Overview
        </h2>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            latestScore
              ? "bg-emerald-100 text-emerald-700"
              : evaluation
                ? "bg-blue-100 text-blue-700"
                : "bg-amber-100 text-amber-700"
          }`}
        >
          {status}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-sm font-medium text-slate-600">
            AI Evaluation Score
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-800">
            {evaluation?.ai_score ?? "—"}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Preliminary AI-generated score
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-sm font-medium text-emerald-700">Final Score</p>

          <p className="mt-2 text-3xl font-bold text-emerald-800">
            {latestScore?.final_score ?? "—"}
          </p>

          <p className="mt-2 text-xs text-emerald-700">
            {latestScore ? "Finalized grade" : "Awaiting finalization"}
          </p>
        </div>
      </div>

      {totalPoints > 0 && (
        <p className="mt-4 text-sm text-slate-500">
          Current rubric maximum:{" "}
          <span className="font-semibold text-slate-700">
            {totalPoints} points
          </span>
        </p>
      )}

      <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
        <div>
          <p className="text-xs text-slate-500">Evaluated On</p>

          <p className="mt-1 text-sm font-medium text-slate-700">
            {evaluation
              ? formatDate(evaluation.evaluated_at)
              : "Not evaluated yet"}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Finalized On</p>

          <p className="mt-1 text-sm font-medium text-slate-700">
            {latestScore
              ? formatDate(latestScore.finalized_at)
              : "Not finalized yet"}
          </p>
        </div>
      </div>

      {!evaluation && !latestScore && (
        <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-800">
            Your submission is awaiting evaluation.
          </p>

          <p className="mt-2 text-sm text-amber-700">
            Your evaluation results will appear here once your submission has
            been assessed.
          </p>
        </div>
      )}
    </section>
  );
}

// Evaluation Feedback Component
function EvaluationFeedback({ evaluation }) {
  return (
    <section className={panelClass}>
      <h2 className="text-lg font-semibold text-slate-800">
        Evaluation Feedback
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Review the AI-generated feedback on your submission.
      </p>

      {evaluation?.feedback ? (
        <div className="mt-4 whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
          {evaluation.feedback}
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-slate-200 p-5 text-center">
          <p className="text-sm text-slate-500">
            {evaluation
              ? "No feedback was provided for this evaluation."
              : "Feedback is not available yet."}
          </p>
        </div>
      )}

      {evaluation && (
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          AI-generated feedback is preliminary and may be reviewed by your
          instructor.
        </p>
      )}
    </section>
  );
}

// Grading Rubric Component
function GradingRubric({ rubric, criteria, totalPoints }) {
  return (
    <section className={panelClass}>
      <h2 className="text-lg font-semibold text-slate-800">Grading Rubric</h2>

      {!rubric ? (
        <p className="mt-4 text-sm text-slate-500">
          No rubric is available for this assignment.
        </p>
      ) : (
        <>
          <p className="mt-2 break-words text-sm text-slate-600">
            {rubric.title}
          </p>

          {criteria.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No grading criteria have been added.
            </p>
          ) : (
            <>
              <div className="mt-4 space-y-3">
                {criteria.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3"
                  >
                    <p className="min-w-0 break-words text-sm font-medium text-slate-700">
                      {item.criterion}
                    </p>

                    <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                      {item.max_points} pts
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
                <p className="text-sm font-semibold text-slate-700">
                  Total Possible Points
                </p>

                <p className="text-lg font-bold text-emerald-700">
                  {totalPoints}
                </p>
              </div>
            </>
          )}

          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            These are the current rubric criteria and their maximum possible
            points, not your individual criterion scores.
          </p>
        </>
      )}
    </section>
  );
}

// Score History Component
function ScoreHistorySection({ history }) {
  return (
    <section className={panelClass}>
      <h2 className="text-lg font-semibold text-slate-800">Score History</h2>

      <p className="mt-1 text-sm text-slate-500">
        Review the finalized grading records for your submission.
      </p>

      {history.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-slate-200 p-5 text-center">
          <p className="text-sm text-slate-500">
            No finalized score records yet.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {history.map((record, index) => (
            <article
              key={record.id}
              className="rounded-lg border border-slate-200 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500">Finalized Score</p>

                  <p className="mt-1 text-2xl font-bold text-slate-800">
                    {record.final_score ?? "N/A"}
                  </p>
                </div>

                {index === 0 && (
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                    Latest
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-2">
                <p className="break-words text-sm text-slate-600">
                  Scored by:{" "}
                  <span className="font-medium text-slate-700">
                    {record.scored_by || "Not available"}
                  </span>
                </p>

                <p className="text-sm text-slate-600">
                  Finalized on: {formatDate(record.finalized_at)}
                </p>

                {record.challenge_id != null && (
                  <p className="text-xs font-medium text-blue-700">
                    Associated challenge #{record.challenge_id}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

// Submission Component
function SubmissionSection({ submission }) {
  return (
    <section className={panelClass}>
      <h2 className="text-lg font-semibold text-slate-800">Your Submission</h2>

      <p className="mt-1 text-sm text-slate-500">
        Submitted on {formatDate(submission.submitted_at)}
      </p>

      {submission.content && (
        <div className="mt-5">
          <h3 className="mb-2 text-sm font-medium text-slate-700">
            Written Response
          </h3>

          <div className="whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
            {submission.content}
          </div>
        </div>
      )}

      {submission.attachment_name && (
        <div className="mt-5">
          <h3 className="mb-2 text-sm font-medium text-slate-700">
            Attached File
          </h3>

          <div className="rounded-lg border border-slate-200 p-4">
            <p className="break-all text-sm font-medium text-slate-700">
              {submission.attachment_name}
            </p>

            {submission.attachment_size != null && (
              <p className="mt-1 text-xs text-slate-500">
                {(submission.attachment_size / 1024).toFixed(1)} KB
              </p>
            )}
          </div>
        </div>
      )}

      {!submission.content && !submission.attachment_name && (
        <p className="mt-4 text-sm text-slate-500">
          No submission content is available.
        </p>
      )}
    </section>
  );
}

// Main Page Component
export default function StudentEvaluationDetails() {
  const { id } = useParams();

  const location = useLocation();

  const navigationSources = {
    grades: {
      path: "/student-grades",
      label: "My Grades",
    },

    challenges: {
      path: "/student-challenges",
      label: "My Challenges",
    },

    submissions: {
      path: "/student-submissions",
      label: "My Submissions",
    },
  };

  const navigationSource =
    navigationSources[location.state?.from] || navigationSources.submissions;

  const backPath = navigationSource.path;
  const backLabel = navigationSource.label;

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const studentId = Number(user?.user_id);
  const submissionId = Number(id);

  // State declarations
  const [submission, setSubmission] = useState(null);
  const [assignment, setAssignment] = useState(null);
  const [classroom, setClassroom] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [rubric, setRubric] = useState(null);
  const [criteria, setCriteria] = useState([]);
  const [scoreHistory, setScoreHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve submission and grading information
  useEffect(() => {
    let active = true;

    async function loadDetails() {
      setLoading(true);
      setError("");
      setSubmission(null);
      setAssignment(null);
      setClassroom(null);
      setEvaluation(null);
      setRubric(null);
      setCriteria([]);
      setScoreHistory([]);

      try {
        if (!Number.isInteger(studentId) || studentId <= 0) {
          throw new Error("Invalid student account.");
        }

        if (!Number.isInteger(submissionId) || submissionId <= 0) {
          throw new Error("Invalid submission ID.");
        }

        const submissionData = await getSubmissionById(submissionId);

        if (!submissionData) {
          throw new Error("Submission not found.");
        }

        if (Number(submissionData.student_id) !== studentId) {
          throw new Error("You do not have access to this submission.");
        }

        const [
          assignmentData,
          classroomData,
          evaluationData,
          rubricData,
          criteriaData,
          scoreHistoryData,
        ] = await Promise.all([
          getAssignments(),
          getClassrooms(),
          getEvaluationBySubmissionId(submissionId),
          getRubrics(),
          getRubricCriteria(),
          getScoreHistoryBySubmissionId(submissionId),
        ]);

        const selectedAssignment = assignmentData.find(
          (item) => Number(item.id) === Number(submissionData.assignment_id),
        );

        const selectedClassroom = classroomData.find(
          (item) => Number(item.id) === Number(selectedAssignment?.classroomId),
        );

        const selectedRubric = rubricData.find(
          (item) =>
            Number(item.assignment_id) === Number(submissionData.assignment_id),
        );

        const selectedCriteria = selectedRubric
          ? criteriaData.filter(
              (item) => Number(item.rubric_id) === Number(selectedRubric.id),
            )
          : [];

        const sortedHistory = scoreHistoryData
          .filter((item) => Number(item.submission_id) === submissionId)
          .sort(
            (a, b) =>
              new Date(b.finalized_at).getTime() -
                new Date(a.finalized_at).getTime() ||
              Number(b.id) - Number(a.id),
          );

        if (active) {
          setSubmission(submissionData);
          setAssignment(selectedAssignment || null);
          setClassroom(selectedClassroom || null);
          setEvaluation(evaluationData);
          setRubric(selectedRubric || null);
          setCriteria(selectedCriteria);
          setScoreHistory(sortedHistory);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load evaluation details.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDetails();

    return () => {
      active = false;
    };
  }, [studentId, submissionId]);

  // Derived values
  // These must remain OUTSIDE the useEffect block.
  const latestScore = latestScoreFor(scoreHistory, submissionId);

  const totalPoints = criteria.reduce(
    (total, item) => total + (Number(item.max_points) || 0),
    0,
  );

  // Page rendering
  return (
    <StudentLayout>
      <div className="space-y-6">
        <Link
          to={backPath}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
        >
          <span aria-hidden="true">←</span>
          Back to {backLabel}
        </Link>

        <section className="rounded-2xl border border-[#cce7dd] bg-[#e5f5ef] p-5 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Student Evaluation
          </p>

          <h1 className="mt-2 text-2xl font-bold text-slate-800 sm:text-3xl">
            Evaluation Details
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Review your submission, AI evaluation, feedback, and finalized
            grades.
          </p>
        </section>

        {loading ? (
          <section className={panelClass}>
            <p className="text-sm text-slate-500">
              Loading evaluation details...
            </p>
          </section>
        ) : error ? (
          <section
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-5"
          >
            <h2 className="font-semibold text-red-700">
              Unable to load evaluation
            </h2>

            <p className="mt-2 text-sm text-red-600">{error}</p>

            <Link
              to={backPath}
              className="mt-4 inline-block text-sm font-medium text-red-700 underline"
            >
              Return to {backLabel}
            </Link>
          </section>
        ) : submission ? (
          <>
            <section className={panelClass}>
              <p className="text-sm text-slate-500">Assignment</p>

              <h2 className="mt-1 break-words text-xl font-semibold text-slate-800">
                {assignment?.title || "Assignment unavailable"}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {classroom?.name || "Classroom unavailable"}
              </p>
            </section>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {/* Left Column */}
              <div className="min-w-0 space-y-5 lg:col-span-2">
                <EvaluationOverview
                  evaluation={evaluation}
                  latestScore={latestScore}
                  totalPoints={totalPoints}
                />

                <EvaluationFeedback evaluation={evaluation} />

                <StudentChallengeSection
                  key={submission.id}
                  submissionId={submission.id}
                  evaluation={evaluation}
                  latestScore={latestScore}
                />

                <SubmissionSection submission={submission} />

                <ScoreHistorySection history={scoreHistory} />
              </div>

              {/* Right Column */}
              <div className="min-w-0 space-y-5">
                <GradingRubric
                  rubric={rubric}
                  criteria={criteria}
                  totalPoints={totalPoints}
                />

                <section className={panelClass}>
                  <h2 className="text-lg font-semibold text-slate-800">
                    Submission Information
                  </h2>

                  <div className="mt-4 space-y-4">
                    <div>
                      <p className="text-xs text-slate-500">Submission ID</p>

                      <p className="mt-1 text-sm font-medium text-slate-700">
                        #{submission.id}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">Date Submitted</p>

                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {formatDate(submission.submitted_at)}
                      </p>
                    </div>

                    {submission.delete_after && (
                      <div>
                        <p className="text-xs text-slate-500">
                          Scheduled Data Deletion
                        </p>

                        <p className="mt-1 text-sm font-medium text-slate-700">
                          {formatDate(submission.delete_after)}
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </StudentLayout>
  );
}
