
import { get } from './client.js'

export const getEvaluations = () =>
  get('/api/evaluations/get')

export const getEvaluationById = (id) =>
  get('/api/evaluations/get/' + id)

export const getEvaluationBySubmissionId = (submissionId) =>
  get('/api/evaluations/submission/' + submissionId)
