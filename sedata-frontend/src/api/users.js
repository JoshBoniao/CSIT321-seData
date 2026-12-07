import { get } from './client.js'

export const getUsers = () => get('/api/user/get')