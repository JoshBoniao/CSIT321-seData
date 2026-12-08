import { get, post, put } from "./client.js";

// Retrieve deletion requests belonging to a student.
export const getStudentDeletionRequests = (studentId) =>
  get("/api/deletion-requests/student/" + studentId);

// Retrieve deletion requests from a teacher's classrooms.
export const getTeacherDeletionRequests = (teacherId) =>
  get("/api/deletion-requests/teacher/" + teacherId);

// Create a student deletion request.
export const createDeletionRequest = ({
  submissionId,
  studentId,
}) => {
  const params = new URLSearchParams({
    submission_id: String(submissionId),
    student_id: String(studentId),
  });

  return post(
    "/api/deletion-requests/post?" + params.toString(),
    {}
  );
};

// Approve a pending deletion request.
export const approveDeletionRequest = ({
  requestId,
  teacherId,
}) => {
  const params = new URLSearchParams({
    teacher_id: String(teacherId),
  });

  return put(
    "/api/deletion-requests/approve/" +
      requestId +
      "?" +
      params.toString(),
    {}
  );
};