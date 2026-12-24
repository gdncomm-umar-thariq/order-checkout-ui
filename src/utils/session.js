// Remembers who is logged in. Kept in localStorage, so it survives a reload.
import { ref } from 'vue'

const STORAGE_KEY = 'session'

/** On page load: read the saved login, unless it has already expired. */
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return saved?.expiresAt > Date.now() ? saved : null
  } catch {
    return null
  }
}

/** { token, expiresAt, name, email }, or null for a guest. Pages update when it changes. */
export const session = ref(load())

export function saveSession(newSession) {
  session.value = newSession
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newSession))
}

export function logout() {
  session.value = null
  localStorage.removeItem(STORAGE_KEY)
}
