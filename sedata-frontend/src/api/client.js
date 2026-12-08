// One place that talks HTTP. Every API module uses these helpers.
async function request(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
  const text = await res.text()
  const error = new Error(
    text || 'The server answered ' + res.status
  )

  error.status = res.status

  throw error
}
  if (res.status === 204) return null
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text // some endpoints return a plain message string
  }
}

export const get = (path) => request(path)
export const post = (path, body) =>
  request(path, { method: 'POST', body: JSON.stringify(body) })
export const put = (path, body) =>
  request(path, { method: 'PUT', body: JSON.stringify(body) })
export const del = (path) => request(path, { method: 'DELETE' })