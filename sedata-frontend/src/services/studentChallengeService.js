
import { getChallenges } from "../api/challenges";
import { getSubmissions } from "../api/submissions";
import { getAssignments } from "../api/assignments";
import { getClassrooms } from "./classroomService";

// Retrieve challenge records belonging to the current student.
export async function getStudentChallenges(studentId) {
  const normalizedStudentId = Number(studentId);

  // Validate the current student ID.
  if (
    !Number.isInteger(normalizedStudentId) ||
    normalizedStudentId <= 0
  ) {
    throw new Error(
      "Unable to identify the current student."
    );
  }

  // Retrieve all required data concurrently.
  const [
    challengeData,
    submissionData,
    assignmentData,
    classroomData,
  ] = await Promise.all([
    getChallenges(),
    getSubmissions(),
    getAssignments(),
    getClassrooms(),
  ]);

  // Validate API responses.
  if (
    !Array.isArray(challengeData) ||
    !Array.isArray(submissionData) ||
    !Array.isArray(assignmentData) ||
    !Array.isArray(classroomData)
  ) {
    throw new Error(
      "The server returned unexpected challenge data."
    );
  }

  // Filter submissions belonging to the current student.
  const studentSubmissions = submissionData.filter(
    (submission) =>
      Number(submission.student_id) === normalizedStudentId
  );

  // Create a lookup map of the student's submissions.
  const submissionMap = new Map(
    studentSubmissions.map((submission) => [
      Number(submission.id),
      submission,
    ])
  );

  // Create a lookup map of assignments.
  const assignmentMap = new Map(
    assignmentData.map((assignment) => [
      Number(assignment.id),
      assignment,
    ])
  );

  // Create a lookup map of classrooms.
  const classroomMap = new Map(
    classroomData.map((classroom) => [
      Number(classroom.id),
      classroom,
    ])
  );

  // Keep only challenges associated with the student's submissions.
  const studentChallenges = challengeData.filter(
    (challenge) =>
      submissionMap.has(Number(challenge.submission_id))
  );

  // Combine challenge records with their related information.
  const challengeRecords = studentChallenges.map(
    (challenge) => {
      const submission = submissionMap.get(
        Number(challenge.submission_id)
      );

      const assignment = assignmentMap.get(
        Number(submission.assignment_id)
      );

      const classroom = classroomMap.get(
        Number(assignment?.classroomId)
      );

      return {
        challengeId: challenge.id,

        submissionId: challenge.submission_id,

        assignmentId: submission.assignment_id,

        assignmentTitle:
          assignment?.title || "Assignment unavailable",

        classroomId: classroom?.id ?? null,

        classroomName:
          classroom?.name || "Classroom unavailable",

        reason: challenge.reason || "",

        status: String(
          challenge.status || "UNKNOWN"
        ).trim().toUpperCase(),

        createdAt: challenge.created_at,

        submittedAt: submission.submitted_at,
      };
    }
  );

  // Display the newest challenges first.
  return challengeRecords.sort(
    (a, b) =>
      (Date.parse(b.createdAt) || 0) -
        (Date.parse(a.createdAt) || 0) ||
      Number(b.challengeId) - Number(a.challengeId)
  );
}
