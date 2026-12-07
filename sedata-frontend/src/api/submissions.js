import { get, post, del } from './client.js'

export const getSubmissions = () =>
  get('/api/submissions/get')

export const getSubmissionById = (id) =>
  get('/api/submissions/get/' + id)

export const createSubmission = (submission) =>
  post('/api/submissions/post', submission)

export const deleteSubmission = (id) =>
  del('/api/submissions/delete/' + id)


export async function uploadSubmission({
  assignmentId,
  studentId,
  content,
  attachment,
}) {
  const formData = new FormData();

  formData.append("assignment_id", assignmentId);
  formData.append("student_id", studentId);
  formData.append("content", content || "");

  if (attachment) {
    formData.append("attachment", attachment);
  }

  const response = await fetch("/api/submissions/upload", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const message = await response.text();

    throw new Error(
      message || "Unable to submit your work."
    );
  }

  return response.json();
}
