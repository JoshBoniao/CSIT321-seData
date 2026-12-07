import { get } from './client.js'

export const getRubricCriteria = () =>
  get('/api/rubric-criterion/get')