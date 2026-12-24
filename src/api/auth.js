// Calls to user-service.
import { saveSession } from '@/utils/session'
import { request } from './http'

const BASE_URL = 'http://localhost:8082/api'

/** Creates an account. Throws status 409 if the email is already taken. */
export function register({ fullName, email, password }) {
  return request(`${BASE_URL}/auth/register`, {
    method: 'POST',
    body: { fullName, email, password },
  })
}

/** Logs in, asks who the user is, and remembers both. */
export async function login(email, password) {
  const { accessToken, expiresIn } = await request(`${BASE_URL}/auth/login`, {
    method: 'POST',
    body: { email, password },
  })
  const user = await request(`${BASE_URL}/users/me`, { token: accessToken })

  saveSession({
    token: accessToken,
    expiresAt: Date.now() + expiresIn * 1000,
    name: user.fullName,
    email: user.email,
  })
}
