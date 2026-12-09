import { get, post } from './client.js'

export const getScoreHistory = () =>
  get('/api/score-history/get')

export const getScoreHistoryById = (id) =>
  get('/api/score-history/get/' + id)

export const getScoreHistoryBySubmissionId = (submissionId) =>
  get('/api/score-history/submission/' + submissionId)

export const getLatestScore = (submissionId) =>
  get('/api/score-history/latest/' + submissionId)

export const finalizeScore = (score) =>
  post('/api/score-history/post', score)

export function compareScoreHistory(a, b) {
  return (
    Date.parse(b.finalized_at) - Date.parse(a.finalized_at) ||
    Number(b.id) - Number(a.id)
  )
}

export function latestScoreFor(history, submissionId) {
  if (!Array.isArray(history)) {
    return null
  }

  return history
    .filter(
      (record) =>
        Number(record.submission_id) === Number(submissionId)
    )
    .sort(compareScoreHistory)[0] ?? null
}