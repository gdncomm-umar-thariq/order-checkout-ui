const STORAGE_KEY = 'guest-token'

/**
 * The random ID of a guest's cart. Made the first time it is needed,
 * then kept in localStorage so the cart is still there tomorrow.
 */
export function guestToken() {
  let token = localStorage.getItem(STORAGE_KEY)
  if (!token) {
    token = crypto.randomUUID()
    localStorage.setItem(STORAGE_KEY, token)
  }
  return token
}
