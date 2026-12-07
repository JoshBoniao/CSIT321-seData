
import { del, get, post, put } from './client.js'

export const getCriteria = () =>
  get('/api/rubric-criterion/get')

export const getRubricCriteria = getCriteria

export const createCriterion = (criterion) =>
  post('/api/rubric-criterion/post', criterion)

export const updateCriterion = (id, criterion) =>
  put('/api/rubric-criterion/put/' + id, criterion)

export const deleteCriterion = (id) =>
  del('/api/rubric-criterion/delete/' + id)