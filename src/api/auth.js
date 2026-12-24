// Calls to user-service.
import { saveSession } from '@/utils/session'
import { request } from './http'

const BASE_URL = 'http://localhost:8082/api'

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
