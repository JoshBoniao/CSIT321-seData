import { get, post } from './client.js'

export const getAuditLogs = () => get('/api/audit/get')

// Fire-and-forget: a failed log must never block the teacher's action.
export function logAction(userId, action, entityType) {
  return post('/api/audit/post', { userId, action, entityType }).catch(() => {})
}