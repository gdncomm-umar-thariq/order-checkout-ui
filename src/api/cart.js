// Cart calls to order-checkout.
import { guestToken } from '@/utils/guestToken'
import { session } from '@/utils/session'
import { request } from './http'

const BASE_URL = 'http://localhost:8080/api/cart'

/** Says whose cart it is: the login token for users, the guest ID for guests. */
function owner() {
  return session.value
    ? { token: session.value.token }
    : { headers: { 'X-Guest-Token': guestToken() } }
}

/** All items in the cart, newest first. */
export function getCart() {
  return request(BASE_URL, owner())
}

/** Changes the quantity and returns the updated item. */
export function updateCartItem(id, quantity) {
  return request(`${BASE_URL}/items/${id}`, { ...owner(), method: 'PATCH', body: { quantity } })
}

export function removeCartItem(id) {
  return request(`${BASE_URL}/items/${id}`, { ...owner(), method: 'DELETE' })
}
