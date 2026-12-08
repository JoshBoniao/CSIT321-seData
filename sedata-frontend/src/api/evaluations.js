
import { get } from './client.js'

export const getEvaluations = () =>
  get('/api/evaluations/get')

export const getEvaluationById = (id) =>
  get('/api/evaluations/get/' + id)

export async function getEvaluationBySubmissionId(submissionId) {
  try {
    return await get(
      '/api/evaluations/submission/' + submissionId
    )
  } catch (error) {
    if (error.status === 404) {
      return null
    }

    throw error
  }
}