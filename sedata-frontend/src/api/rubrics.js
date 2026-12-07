import { del, get, post, put } from './client.js'

export const getRubrics = () => get('/api/rubric/get')
export const createRubric = (rubric) => post('/api/rubric/post', rubric)
export const updateRubric = (id, rubric) => put('/api/rubric/put/' + id, rubric)
export const deleteRubric = (id) => del('/api/rubric/delete/' + id)