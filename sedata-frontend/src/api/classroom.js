import { del, get, post, put } from './client.js'

export const getClassrooms = () => get('/api/classroom/get')
export const createClassroom = (classroom) => post('/api/classroom/post', classroom)
// The controller reads the id from the query string, not the path.
export const updateClassroom = (id, classroom) =>
  put('/api/classroom/putClassroom?id=' + id, classroom)
export const deleteClassroom = (id) => del('/api/classroom/deleteClassroom/' + id)