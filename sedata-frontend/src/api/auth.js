import { post } from './client.js'

export async function signOut() {
  try {
    await post('/api/auth/logout', {})
  } catch (error) {
    if (error.status !== 401) throw error
  }
  localStorage.removeItem('user')
}
