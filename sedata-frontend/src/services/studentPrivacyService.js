import { getSubmissions } from "../api/submissions";
import { getAssignments } from "../api/assignments";
import { getClassrooms } from "./classroomService";

import {
  getStudentDeletionRequests,
} from "../api/deletionRequests";

// Retrieve privacy records for the current student.
export async function getStudentPrivacyData(studentId) {
  const normalizedStudentId = Number(studentId);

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
    submissionData,
    assignmentData,
    classroomData,
    deletionRequestResult,
  ] = await Promise.all([
    getSubmissions(),
    getAssignments(),
    getClassrooms(),

    getStudentDeletionRequests(normalizedStudentId)
      .then((data) => ({
        data,
        available: true,
      }))
      .catch((error) => {
        if (error.status === 404) {
          return {
            data: [],
            available: false,
          };
        }

        throw error;
      }),
  ]);

  const deletionRequestData =
    deletionRequestResult.data;

  // Validate API responses.
  if (
    !Array.isArray(submissionData) ||
    !Array.isArray(assignmentData) ||
    !Array.isArray(classroomData) ||
    !Array.isArray(deletionRequestData)
  ) {
    throw new Error(
      "The server returned unexpected privacy data."
    );
  }

  // Create assignment lookup map.
  const assignmentMap = new Map(
    assignmentData.map((assignment) => [
      Number(assignment.id),
      assignment,
    ])
  );

  // Create classroom lookup map.
  const classroomMap = new Map(
    classroomData.map((classroom) => [
      Number(classroom.id),
      classroom,
    ])
  );

  // Retrieve submissions belonging to this student.
  const studentSubmissions = submissionData.filter(
    (submission) =>
      Number(submission.student_id) ===
      normalizedStudentId
  );

  // Retrieve deletion requests belonging to this student.
  const studentRequests = deletionRequestData.filter(
    (request) =>
      Number(request.student_id) ===
      normalizedStudentId
  );

  // Associate existing deletion requests with submissions.
  const requestMap = new Map(
    studentRequests
      .filter(
        (request) => request.submission_id != null
      )
      .map((request) => [
        Number(request.submission_id),
        request,
      ])
  );

  // Combine stored submission and privacy information.
  const storedSubmissions = studentSubmissions.map(
    (submission) => {
      const assignment = assignmentMap.get(
        Number(submission.assignment_id)
      );

      const classroom = classroomMap.get(
        Number(assignment?.classroomId)
      );

      const deletionRequest = requestMap.get(
        Number(submission.id)
      );

      return {
        submissionId: submission.id,

        assignmentId: submission.assignment_id,

        assignmentTitle:
          assignment?.title ||
          "Assignment unavailable",

        classroomId:
          assignment?.classroomId ?? null,

        classroomName:
          classroom?.name ||
          "Classroom unavailable",

        submittedAt:
          submission.submitted_at ?? null,

        consentAt:
          submission.consent_at ?? null,

        deleteAfter:
          submission.delete_after ?? null,

        retentionDays:
          assignment?.retentionDays ?? null,

        attachmentName:
          submission.attachment_name ?? null,

        attachmentSize:
          submission.attachment_size ?? null,

        hasWrittenContent:
          Boolean(submission.content?.trim()),

        deletionRequestId:
          deletionRequest?.id ?? null,

        deletionRequestStatus:
          deletionRequest?.status ?? null,

        deletionRequestedAt:
          deletionRequest?.requested_at ?? null,
      };
    }
  );

  // Prepare deletion request history.
  const deletionRequests = studentRequests.map(
    (request) => {
      const classroom = classroomMap.get(
        Number(request.classroom_id)
      );

      return {
        requestId: request.id,

        submissionId:
          request.submission_id ?? null,

        assignmentTitle:
          request.assignment_title ||
          "Untitled Assignment",

        classroomId:
          request.classroom_id,

        classroomName:
          classroom?.name ||
          "Classroom unavailable",

        status: request.status,

        requestedAt:
          request.requested_at ?? null,

        processedAt:
          request.processed_at ?? null,

        processedBy:
          request.processed_by ?? null,
      };
    }
  );

  // Sort the most recent submissions first.
  storedSubmissions.sort(
    (a, b) =>
      (Date.parse(b.submittedAt) || 0) -
      (Date.parse(a.submittedAt) || 0)
  );

  // Sort the most recent requests first.
  deletionRequests.sort(
    (a, b) =>
      (Date.parse(b.requestedAt) || 0) -
      (Date.parse(a.requestedAt) || 0)
  );

  return {
    storedSubmissions,
    deletionRequests,
    deletionRequestsAvailable:
      deletionRequestResult.available,
  };
}

// Determine the retention status of a stored submission.
export function getRetentionStatus(
  submission,
  currentTime
) {
  if (
    submission.deletionRequestStatus === "PENDING"
  ) {
    return "deletion-requested";
  }

  if (!submission.deleteAfter) {
    return "awaiting-finalization";
  }

  const expirationTime = Date.parse(
    submission.deleteAfter
  );

  if (!Number.isFinite(expirationTime)) {
    return "unknown";
  }

  if (expirationTime <= currentTime) {
    return "expired";
  }

  return "active";
}