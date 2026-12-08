import { del, get, post, put } from './client.js'

export const getAssignments = () => get('/api/assignment/get')

export const createAssignment = (assignment) =>
  post('/api/assignment/post', assignment)

export const updateAssignment = (id, assignment) =>
  put('/api/assignment/put/' + id, assignment)

export const deleteAssignment = (id) => 
  del('/api/assignment/deleteAssignment/' + id)