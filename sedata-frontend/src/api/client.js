// All writes carry a same-origin request header, including multipart uploads.
export async function request(path, options = {}) {
  const { headers, ...requestOptions } = options
  const requestHeaders = new Headers(headers)
  if (options.method && options.method !== 'GET') {
    requestHeaders.set('X-SEData-Request', '1')
  }
  if (typeof options.body === 'string') {
    requestHeaders.set('Content-Type', 'application/json')
  }

  const res = await fetch(path, {
    ...requestOptions,
    credentials: 'same-origin',
    headers: requestHeaders,
  })
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/api/auth/')) {
      localStorage.removeItem('user')
      window.location.replace('/login')
    }
    const text = await res.text()
    let message = text
    try {
      const problem = JSON.parse(text)
      message = problem.detail || problem.message || problem.error || text
    } catch {
      // Some endpoints return an error as plain text.
    }
    const error = new Error(message || 'The server answered ' + res.status)
    error.status = res.status
    throw error
  }
  if (res.status === 204) return null
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

export const get = (path) => request(path)
export const post = (path, body) =>
  request(path, { method: 'POST', body: JSON.stringify(body) })
export const put = (path, body) =>
  request(path, { method: 'PUT', body: JSON.stringify(body) })
export const del = (path) => request(path, { method: 'DELETE' })