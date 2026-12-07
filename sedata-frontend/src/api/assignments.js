import { get } from './client.js'

export const getAssignments = () => get('/api/assignment/get')