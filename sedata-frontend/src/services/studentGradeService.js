
import { getSubmissions } from "../api/submissions";
import { getAssignments } from "../api/assignments";
import { getClassrooms } from "./classroomService";
import { getEvaluations } from "../api/evaluations";
import {
  getScoreHistory,
  latestScoreFor,
} from "../api/scoreHistory";

// Retrieve grade records for the current student.
export async function getStudentGrades(studentId) {
  const normalizedStudentId = Number(studentId);

  if (
    !Number.isInteger(normalizedStudentId) ||
    normalizedStudentId <= 0
  ) {
    throw new Error("Unable to identify the current student.");
  }

  // Retrieve all required collections concurrently.
  const [
    submissionData,
    assignmentData,
    classroomData,
    evaluationData,
    scoreHistoryData,
  ] = await Promise.all([
    getSubmissions(),
    getAssignments(),
    getClassrooms(),
    getEvaluations(),
    getScoreHistory(),
  ]);

  // Validate API responses.
  if (
    !Array.isArray(submissionData) ||
    !Array.isArray(assignmentData) ||
    !Array.isArray(classroomData) ||
    !Array.isArray(evaluationData) ||
    !Array.isArray(scoreHistoryData)
  ) {
    throw new Error("The server returned unexpected grade data.");
  }

  // Create lookup maps for related records.
  const assignmentMap = new Map(
    assignmentData.map((assignment) => [
      Number(assignment.id),
      assignment,
    ])
  );

  const classroomMap = new Map(
    classroomData.map((classroom) => [
      Number(classroom.id),
      classroom,
    ])
  );

  const evaluationMap = new Map(
    evaluationData.map((evaluation) => [
      Number(evaluation.submission_id),
      evaluation,
    ])
  );

  // Filter submissions belonging to the current student.
  const studentSubmissions = submissionData.filter(
    (submission) =>
      Number(submission.student_id) === normalizedStudentId
  );

  const studentSubmissionIds = new Set(
    studentSubmissions.map((submission) =>
      Number(submission.id)
    )
  );

  // Keep only score records related to this student.
  const studentScoreHistory = scoreHistoryData.filter(
    (record) =>
      studentSubmissionIds.has(Number(record.submission_id))
  );

  // Combine related records into grade objects.
  const gradeRecords = studentSubmissions.map(
    (submission) => {
      const assignment = assignmentMap.get(
        Number(submission.assignment_id)
      );

      const classroom = classroomMap.get(
        Number(assignment?.classroomId)
      );

      const evaluation = evaluationMap.get(
        Number(submission.id)
      );

      const latestScore = latestScoreFor(
        studentScoreHistory,
        submission.id
      );

      const aiScore = evaluation?.ai_score ?? null;

      const finalScore = latestScore?.final_score ?? null;

      const status =
        finalScore !== null
          ? "finalized"
          : evaluation
            ? "evaluated"
            : "pending";

      return {
        submissionId: submission.id,
        assignmentId: submission.assignment_id,

        assignmentTitle:
          assignment?.title || "Assignment unavailable",

        classroomId: classroom?.id ?? null,

        classroomName:
          classroom?.name || "Classroom unavailable",

        submittedAt: submission.submitted_at,

        aiScore,
        finalScore,

        evaluatedAt:
          evaluation?.evaluated_at ?? null,

        finalizedAt:
          latestScore?.finalized_at ?? null,

        scoredBy:
          latestScore?.scored_by ?? null,

        status,
      };
    }
  );

  // Display the most recently submitted work first.
  return gradeRecords.sort(
    (a, b) =>
      (Date.parse(b.submittedAt) || 0) -
      (Date.parse(a.submittedAt) || 0)
  );
}
