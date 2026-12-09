import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import StudentLayout from "../../components/student/StudentLayout";
import { getAssignments } from "../../api/assignments";
import { getClassrooms } from "../../services/classroomService";
import { getEnrollments } from "../../services/enrollmentService";
import { getRubrics } from "../../api/rubrics";
import { getRubricCriteria } from "../../api/rubricCriteria";
import { getSubmissions, uploadSubmission } from "../../api/submissions";
import { getStudentDeletionRequests } from "../../api/deletionRequests";
import { isAssignmentDeletedForStudent } from "../../services/studentAssignmentService";

const panelClass =
  "min-w-0 rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6";

function formatDate(value) {
  if (!value) return "Not specified";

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

function RubricSection({ rubric, criteria }) {
  const totalPoints = criteria.reduce(
    (total, item) => total + Number(item.max_points || 0),
    0,
  );

  return (
    <section className="mt-6 border-t border-[#dce5ea] pt-5">
      <h2 className="text-lg font-bold text-[#183044]">Grading rubric</h2>

      {rubric ? (
        <>
          <p className="mt-2 text-sm text-[#546b7d]">{rubric.title}</p>

          {criteria.length === 0 ? (
            <p className="mt-4 text-sm text-[#546b7d]">
              No grading criteria available.
            </p>
          ) : (
            <>
              <div className="mt-4 space-y-3">
                {criteria.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-[#dce5ea] bg-[#f8fafc] p-3"
                  >
                    <p className="min-w-0 break-words text-sm text-[#183044]">
                      {item.criterion}
                    </p>

                    <span className="shrink-0 text-sm font-semibold text-[#105f5b]">
                      {item.max_points} pts
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex justify-between border-t border-[#dce5ea] pt-4">
                <span className="font-semibold text-[#183044]">
                  Total points
                </span>

                <span className="font-bold text-[#105f5b]">{totalPoints}</span>
              </div>
            </>
          )}
        </>
      ) : (
        <p className="mt-3 text-sm text-[#546b7d]">
          No rubric has been assigned yet.
        </p>
      )}
    </section>
  );
}

export default function StudentAssignmentDetails() {
  const { id } = useParams();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const studentId = Number(user.user_id);
  const assignmentId = Number(id);

  const [assignment, setAssignment] = useState(null);
  const [deletedByRequest, setDeletedByRequest] = useState(false);
  const [classroom, setClassroom] = useState(null);
  const [rubric, setRubric] = useState(null);
  const [criteria, setCriteria] = useState([]);
  const [submission, setSubmission] = useState(null);

  const [content, setContent] = useState("");
  const [consent, setConsent] = useState(false);

  const [attachment, setAttachment] = useState(null);
  const [fileError, setFileError] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAssignmentDetails() {
      setLoading(true);
      setError("");
      setAssignment(null);
      setDeletedByRequest(false);
      setClassroom(null);
      setRubric(null);
      setCriteria([]);
      setSubmission(null);
      setContent("");
      setConsent(false);
      setAttachment(null);
      setFileError("");
      setSubmitError("");
      setSubmitSuccess("");

      try {
        if (!Number.isInteger(studentId) || studentId <= 0) {
          throw new Error("Please sign in again.");
        }

        if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
          throw new Error("Invalid assignment ID.");
        }

        const [assignmentData, enrollmentData, deletionRequestData] =
          await Promise.all([
            getAssignments(),
            getEnrollments(),
            getStudentDeletionRequests(studentId),
          ]);

        const selectedAssignment = assignmentData.find(
          (item) => Number(item.id) === assignmentId,
        );

        if (!selectedAssignment) {
          throw new Error("Assignment not found.");
        }

        const selectedEnrollment = enrollmentData.find(
          (item) =>
            Number(item.student_id) === studentId &&
            Number(item.classroom_id) ===
              Number(selectedAssignment.classroomId),
        );

        if (!selectedEnrollment) {
          throw new Error("You are not enrolled in this classroom.");
        }

        if (
          isAssignmentDeletedForStudent(
            selectedAssignment,
            deletionRequestData,
          )
        ) {
          if (active) {
            setAssignment(selectedAssignment);
            setDeletedByRequest(true);
          }
          return;
        }

        const [classroomData, rubricData, criteriaData, submissionData] =
          await Promise.all([
            getClassrooms(),
            getRubrics(),
            getRubricCriteria(),
            getSubmissions(),
          ]);

        const selectedClassroom = classroomData.find(
          (item) => Number(item.id) === Number(selectedAssignment.classroomId),
        );

        const selectedRubric = rubricData.find(
          (item) => Number(item.assignment_id) === assignmentId,
        );

        const selectedCriteria = selectedRubric
          ? criteriaData.filter(
              (item) => Number(item.rubric_id) === Number(selectedRubric.id),
            )
          : [];

        const selectedSubmission = submissionData
          .filter(
            (item) =>
              Number(item.assignment_id) === assignmentId &&
              Number(item.student_id) === studentId,
          )
          .sort(
            (a, b) => new Date(b.submitted_at) - new Date(a.submitted_at),
          )[0];

        if (active) {
          setAssignment(selectedAssignment);
          setClassroom(selectedClassroom || null);
          setRubric(selectedRubric || null);
          setCriteria(selectedCriteria);
          setSubmission(selectedSubmission || null);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load assignment.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAssignmentDetails();

    return () => {
      active = false;
    };
  }, [assignmentId, studentId]);

  const overdue =
    assignment?.dueDate &&
    // eslint-disable-next-line react-hooks/purity
    new Date(assignment.dueDate).getTime() < Date.now();

  function handleFileChange(event) {
    const file = event.target.files?.[0];

    setFileError("");
    setAttachment(null);

    if (!file) return;

    const allowedExtensions = ["pdf", "docx", "txt"];

    const extension = file.name.split(".").pop().toLowerCase();

    const maxSize = 10 * 1024 * 1024;

    if (!allowedExtensions.includes(extension)) {
      setFileError("Only PDF, DOCX, and TXT files are allowed.");

      event.target.value = "";
      return;
    }

    if (file.size > maxSize) {
      setFileError("File size must not exceed 10 MB.");

      event.target.value = "";
      return;
    }

    setAttachment(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSubmitError("");
    setSubmitSuccess("");

    if (submitting || submission) {
      return;
    }

    if (!assignment) {
      setSubmitError("Assignment is unavailable.");
      return;
    }

    if (
      assignment.dueDate &&
      new Date(assignment.dueDate).getTime() < Date.now()
    ) {
      setSubmitError("The submission deadline has passed.");
      return;
    }

    if (fileError) {
      setSubmitError("Please resolve the attachment error.");
      return;
    }

    if (!content.trim() && !attachment) {
      setSubmitError("Please write a response or attach a file.");
      return;
    }

    if (!consent) {
      setSubmitError("Please provide consent before submitting.");
      return;
    }

    setSubmitting(true);

    try {
      const savedSubmission = await uploadSubmission({
        assignmentId,
        studentId,
        content: content.trim(),
        attachment,
        consentGiven: consent,
      });

      setSubmission(savedSubmission);

      setContent("");
      setAttachment(null);
      setConsent(false);

      setSubmitSuccess("Your work has been submitted successfully.");
    } catch (err) {
      setSubmitError(err.message || "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <StudentLayout user={user}>
      {/* Back navigation */}
      <Link
        to={
          assignment
            ? `/student-classrooms/${assignment.classroomId}`
            : "/student-classrooms"
        }
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#105f5b] hover:underline"
      >
        &larr; Back to classroom
      </Link>

      {loading ? (
        <div
          role="status"
          className={`${panelClass} text-center text-sm text-[#546b7d]`}
        >
          Loading assignment details...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        >
          {error}
        </div>
      ) : deletedByRequest ? (
        <div
          role="status"
          className="rounded-xl border border-[#b7e4d5] bg-[#e1f2ed] p-5 text-sm text-[#105f5b]"
        >
          <h1 className="text-lg font-bold">Assignment removed</h1>
          <p className="mt-2">
            Your teacher approved your deletion request for this assignment.
            It is no longer available to you, and you cannot submit another
            response.
          </p>
        </div>
      ) : assignment ? (
        <>
          {/* Assignment header */}
          <section className="mb-6 rounded-xl bg-[#105f5b] p-5 text-white sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#a9ead0]">
              {classroom?.name || "Student assignment"}
            </p>

            <h1 className="mt-2 break-words text-2xl font-bold sm:text-3xl">
              {assignment.title}
            </h1>

            <p className="mt-3 text-sm text-white/80">
              Due: {formatDate(assignment.dueDate)}
            </p>

            <span className="mt-4 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              {submission
                ? "Submitted"
                : overdue
                  ? "Past deadline"
                  : "Not submitted"}
            </span>
          </section>

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
            {/* Left panel */}
            <section className={panelClass}>
              <h2 className="text-lg font-bold text-[#183044]">Instructions</h2>

              <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#546b7d]">
                {assignment.instructions || "No instructions provided."}
              </p>

              <RubricSection rubric={rubric} criteria={criteria} />
            </section>

            {/* Right panel */}
            <section className={panelClass}>
              {submission ? (
                <>
                  <h2 className="text-lg font-bold text-[#183044]">
                    Your submission
                  </h2>

                  <div className="mt-4 rounded-lg bg-[#e1f2ed] p-4">
                    <p className="font-semibold text-[#105f5b]">
                      Response submitted
                    </p>

                    <p className="mt-1 text-xs text-[#546b7d]">
                      {formatDate(submission.submitted_at)}
                    </p>
                  </div>

                  {submitSuccess && (
                    <p
                      role="status"
                      className="mt-4 rounded-lg bg-[#e1f2ed] p-3 text-sm text-[#105f5b]"
                    >
                      {submitSuccess}
                    </p>
                  )}

                  {submission.content && (
                    <div className="mt-4">
                      <h3 className="mb-2 text-sm font-semibold text-[#183044]">
                        Written response
                      </h3>

                      <div className="whitespace-pre-wrap break-words rounded-lg border border-[#dce5ea] bg-[#f8fafc] p-4 text-sm text-[#183044]">
                        {submission.content}
                      </div>
                    </div>
                  )}

                  {submission.attachment_name && (
                    <div className="mt-4">
                      <h3 className="mb-2 text-sm font-semibold text-[#183044]">
                        Submitted attachment
                      </h3>

                      <div className="flex items-center gap-3 rounded-lg border border-[#dce5ea] bg-[#f8fafc] p-4">
                        <span aria-hidden="true" className="shrink-0 text-2xl">
                          📄
                        </span>

                        <div className="min-w-0">
                          <p className="break-all text-sm font-semibold text-[#105f5b]">
                            {submission.attachment_name}
                          </p>

                          <p className="mt-1 text-xs text-[#546b7d]">
                            {(
                              Number(submission.attachment_size || 0) / 1024
                            ).toFixed(2)}{" "}
                            KB
                          </p>

                          <p className="mt-1 text-xs text-[#105f5b]">
                            Attachment submitted
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <h2 className="text-lg font-bold text-[#183044]">
                    Submit your work
                  </h2>

                  <form className="mt-5 space-y-5" onSubmit={handleSubmit}>
                    <div>
                      <label
                        htmlFor="submission-content"
                        className="mb-2 block text-sm font-semibold text-[#183044]"
                      >
                        Your response (optional if attaching a file)
                      </label>

                      <textarea
                        id="submission-content"
                        value={content}
                        onChange={(event) => setContent(event.target.value)}
                        rows={10}
                        disabled={Boolean(overdue) || submitting}
                        placeholder="Enter your response here..."
                        className="w-full resize-y rounded-lg border border-[#dce5ea] p-3 text-sm text-[#183044] outline-none focus:border-[#105f5b] disabled:bg-gray-100"
                      />

                      <p className="mt-1 text-right text-xs text-[#546b7d]">
                        {content.length} characters
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#e1edf7] p-4">
                      {/* File attachment */}
                      <div>
                        <p className="mb-2 text-sm font-semibold text-[#183044]">
                          Attachment
                        </p>

                        {attachment ? (
                          <div className="flex items-center justify-between gap-3 rounded-lg border border-[#dce5ea] bg-[#f8fafc] p-4">
                            <div className="min-w-0">
                              <p className="break-all text-sm font-semibold text-[#105f5b]">
                                {attachment.name}
                              </p>

                              <p className="mt-1 text-xs text-[#546b7d]">
                                {(attachment.size / 1024).toFixed(2)} KB
                              </p>
                            </div>

                            <button
                              type="button"
                              disabled={Boolean(overdue)}
                              onClick={() => {
                                setAttachment(null);
                                setFileError("");
                              }}
                              className="shrink-0 rounded-md px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <label
                            className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#dce5ea] bg-[#f8fafc] p-6 text-center ${
                              overdue
                                ? "cursor-not-allowed opacity-50"
                                : "cursor-pointer hover:border-[#105f5b] hover:bg-[#e1f2ed]"
                            }`}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="32"
                              height="32"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="mb-3 text-[#105f5b]"
                              aria-hidden="true"
                            >
                              <path d="M21.44 11.05 12.25 20.24a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.82-2.83l8.48-8.48" />
                            </svg>

                            <span className="text-sm font-semibold text-[#105f5b]">
                              Click to attach a file
                            </span>

                            <span className="mt-2 text-xs text-[#546b7d]">
                              PDF, DOCX, TXT
                            </span>

                            <span className="mt-1 text-xs text-[#546b7d]">
                              Maximum file size: 10 MB
                            </span>

                            <input
                              type="file"
                              accept=".pdf,.docx,.txt"
                              onChange={handleFileChange}
                              disabled={Boolean(overdue)}
                              className="sr-only"
                            />
                          </label>
                        )}

                        {fileError && (
                          <p role="alert" className="mt-2 text-xs text-red-600">
                            {fileError}
                          </p>
                        )}
                      </div>

                      <h3 className="text-sm font-semibold text-[#183044]">
                        Consent notice
                      </h3>

                      <p className="mt-2 text-xs leading-relaxed text-[#546b7d]">
                        Your response and attached file will be stored and used
                        for academic assessment.
                      </p>
                    </div>

                    <label className="flex items-start gap-3 text-sm text-[#546b7d]">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(event) => setConsent(event.target.checked)}
                        disabled={Boolean(overdue)}
                        className="mt-1 accent-[#105f5b]"
                      />

                      <span>
                        I have read the notice and agree to submit my response.
                      </span>
                    </label>

                    {overdue && (
                      <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                        The submission deadline has passed.
                      </p>
                    )}

                    {submitError && (
                      <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                      >
                        {submitError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={
                        submitting ||
                        Boolean(overdue) ||
                        !consent ||
                        Boolean(fileError) ||
                        (!content.trim() && !attachment)
                      }
                      className="w-full rounded-lg bg-[#105f5b] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0c4d49] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submitting ? "Submitting work..." : "Submit work"}
                    </button>
                  </form>
                </>
              )}
            </section>
          </div>
        </>
      ) : null}
    </StudentLayout>
  );
}
