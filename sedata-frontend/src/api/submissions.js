import { get } from './client.js'

export const getSubmissions = () => get('/api/submissions/get')