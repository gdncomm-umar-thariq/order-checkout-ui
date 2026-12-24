// One place that talks HTTP. orders.js and auth.js both use it.
import { logout } from '@/utils/session'

/**
 * Sends a request and returns the JSON answer.
 * If the backend sends an error (400, 401, 404...), throws { status, message, fields? }.
 * Pass a token to send the request as the logged-in user.
 */
export async function request(url, { method = 'GET', body, headers = {}, token } = {}) {
  const allHeaders = { ...headers }
  if (body) allHeaders['Content-Type'] = 'application/json'
  if (token) allHeaders.Authorization = `Bearer ${token}`

  const res = await fetch(url, {
    method,
    headers: allHeaders,
    body: body ? JSON.stringify(body) : undefined,
  })
  const answer = await res.json().catch(() => null)
  if (res.ok) return answer

  // The backend refused our token: it is too old, so forget it
  if (res.status === 401 && token) {
    logout()
    throw { status: 401, message: 'Your login has expired. Please log in again.' }
  }
  throw { message: 'Something went wrong', ...answer, status: res.status }
}
