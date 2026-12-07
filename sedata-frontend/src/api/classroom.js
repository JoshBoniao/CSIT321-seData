import { get } from './client.js'

export const getClassrooms = () => get('/api/classroom/get')