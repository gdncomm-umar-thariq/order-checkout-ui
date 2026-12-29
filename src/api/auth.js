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

/** Logs in with email and password. */
export async function login(email, password) {
  const answer = await request(`${BASE_URL}/auth/login`, {
    method: 'POST',
    body: { email, password },
  })
  await startSession(answer)
}

/**
 * Logs in with Google's token. Creates the account the first time.
 * Throws status 409 if the email already has a password account.
 */
export async function loginWithGoogle(credential) {
  const answer = await request(`${BASE_URL}/auth/google`, {
    method: 'POST',
    body: { credential },
  })
  await startSession(answer)
}

/** Both logins give the same answer: our own token. Ask who the user is, and remember both. */
async function startSession({ accessToken, expiresIn }) {
  const user = await request(`${BASE_URL}/users/me`, { token: accessToken })

  saveSession({
    token: accessToken,
    expiresAt: Date.now() + expiresIn * 1000,
    name: user.fullName,
    email: user.email,
  })
}
