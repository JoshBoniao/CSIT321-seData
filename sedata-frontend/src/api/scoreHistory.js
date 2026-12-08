import { get, post } from './client.js'

export const getScoreHistory = () => get('/api/score-history/get')
export const finalizeScore = (score) => post('/api/score-history/post', score)

// Newest first, matching ScoreHistoryRepository's ORDER BY.
export function latestScoreFor(history, submissionId) {
  return (
    history
      .filter((s) => s.submission_id === submissionId)
      .sort(
        (a, b) =>
          new Date(b.finalized_at) - new Date(a.finalized_at) || b.id - a.id
      )[0] || null
  )
}