
import { getAssignments } from "../api/assignments";
import { getSubmissions } from "../api/submissions";
import { getStudentDeletionRequests } from "../api/deletionRequests";
import { getClassrooms } from "./classroomService";
import { getEnrollments } from "./enrollmentService";

export function isAssignmentDeletedForStudent(assignment, deletionRequests) {
  const normalizedTitle = (assignment.title || "Untitled Assignment")
    .trim()
    .toLowerCase();

  return deletionRequests.some((request) => {
    if (String(request.status).toUpperCase() !== "COMPLETED") {
      return false;
    }

    if (
      request.assignment_id != null &&
      Number(request.assignment_id) === Number(assignment.id)
    ) {
      return true;
    }

    // Older completed requests do not have assignment_id; use their saved
    // classroom and title to continue honoring those approvals.
    return (
      request.assignment_id == null &&
      Number(request.classroom_id) === Number(assignment.classroomId) &&
      String(request.assignment_title || "Untitled Assignment")
        .trim()
        .toLowerCase() === normalizedTitle
    );
  });
}

export async function getStudentAssignments(studentId) {
  const normalizedStudentId = Number(studentId);

  // Validate the current student
  if (
    !Number.isInteger(normalizedStudentId) ||
    normalizedStudentId <= 0
  ) {
    throw new Error("Unable to identify the current student.");
  }

  // Retrieve all required records concurrently
  const [
    assignmentData,
    classroomData,
    enrollmentData,
    submissionData,
    deletionRequestData,
  ] = await Promise.all([
    getAssignments(),
    getClassrooms(),
    getEnrollments(),
    getSubmissions(),
    getStudentDeletionRequests(normalizedStudentId),
  ]);

  // Validate the API responses
  if (
    !Array.isArray(assignmentData) ||
    !Array.isArray(classroomData) ||
    !Array.isArray(enrollmentData) ||
    !Array.isArray(submissionData) ||
    !Array.isArray(deletionRequestData)
  ) {
    throw new Error(
      "The server returned unexpected assignment data."
    );
  }

  // Retrieve the student's classroom enrollments
  const studentEnrollments = enrollmentData.filter(
    (enrollment) =>
      Number(enrollment.student_id) === normalizedStudentId
  );

  // Store enrolled classroom IDs
  const enrolledClassroomIds = new Set(
    studentEnrollments.map((enrollment) =>
      Number(enrollment.classroom_id)
    )
  );

  // Create a classroom lookup
  const classroomMap = new Map(
    classroomData.map((classroom) => [
      Number(classroom.id),
      classroom,
    ])
  );

  // Retrieve submissions belonging to the student
  const studentSubmissions = submissionData.filter(
    (submission) =>
      Number(submission.student_id) === normalizedStudentId
  );

  // Sort submissions from newest to oldest
  const sortedSubmissions = [...studentSubmissions].sort(
    (a, b) =>
      (Date.parse(b.submitted_at) || 0) -
        (Date.parse(a.submitted_at) || 0) ||
      Number(b.id) - Number(a.id)
  );

  // Store the latest submission for each assignment
  const submissionMap = new Map();

  for (const submission of sortedSubmissions) {
    const assignmentId = Number(submission.assignment_id);

    if (!submissionMap.has(assignmentId)) {
      submissionMap.set(assignmentId, submission);
    }
  }

  // Only include assignments from enrolled classrooms
  const studentAssignments = assignmentData.filter(
    (assignment) =>
      enrolledClassroomIds.has(
        Number(assignment.classroomId)
      ) && !isAssignmentDeletedForStudent(assignment, deletionRequestData)
  );

  // Combine assignment, classroom and submission information
  const assignmentRecords = studentAssignments.map(
    (assignment) => {
      const classroom = classroomMap.get(
        Number(assignment.classroomId)
      );

      const submission = submissionMap.get(
        Number(assignment.id)
      );

      return {
        assignmentId: assignment.id,
        assignmentTitle:
          assignment.title || "Untitled Assignment",

        classroomId: assignment.classroomId,
        classroomName:
          classroom?.name || "Classroom unavailable",

        instructions: assignment.instructions || "",
        dueDate: assignment.dueDate ?? null,

        hasSubmission: Boolean(submission),
        submissionId: submission?.id ?? null,
        submittedAt: submission?.submitted_at ?? null,
      };
    }
  );

  // Sort assignments by deadline
  return assignmentRecords.sort((a, b) => {
    const dateA = Date.parse(a.dueDate);
    const dateB = Date.parse(b.dueDate);

    const deadlineA = Number.isFinite(dateA)
      ? dateA
      : Infinity;

    const deadlineB = Number.isFinite(dateB)
      ? dateB
      : Infinity;

    if (deadlineA !== deadlineB) {
      return deadlineA - deadlineB;
    }

    return Number(a.assignmentId) - Number(b.assignmentId);
  });
}
