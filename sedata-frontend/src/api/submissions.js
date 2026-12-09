import { get, post, del, request } from './client.js'

export const getSubmissions = () =>
  get('/api/submissions/get')

export const getSubmissionById = (id) =>
  get('/api/submissions/get/' + id)

export const createSubmission = (
  submission,
  consentGiven = false
) =>
  post(
    '/api/submissions/post?consent_given=' +
      String(consentGiven === true),
    submission
  )

export const deleteSubmission = (id) =>
  del('/api/submissions/delete/' + id)

export async function uploadSubmission({
  assignmentId,
  content,
  attachment,
  consentGiven = false,
}) {
  const formData = new FormData();

  formData.append("assignment_id", assignmentId);
  formData.append("content", content || "");
  formData.append(
    "consent_given",
    String(consentGiven === true)
  );

  if (attachment) {
    formData.append("attachment", attachment);
  }

  return request("/api/submissions/upload", {
    method: "POST",
    body: formData,
  });
}
