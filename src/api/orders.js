// Calls to order-checkout.
import { session } from '@/utils/session'
import { request } from './http'

const BASE_URL = 'http://localhost:8080/api/orders'

/**
 * Buy Now: creates a PENDING order. Same key again returns the same order.
 * Logged in: the token links the order to the user. Guest: no token is sent.
 */
export function createOrder(order, idempotencyKey) {
  return request(BASE_URL, {
    method: 'POST',
    headers: { 'Idempotency-Key': idempotencyKey },
    body: order,
    token: session.value?.token,
  })
}

/** Pay Now: pays for a PENDING order. simulateFailure = true makes the card decline. */
export function payOrder(orderNumber, simulateFailure = false) {
  return request(`${BASE_URL}/${encodeURIComponent(orderNumber)}/pay`, {
    method: 'POST',
    body: { simulateFailure },
  })
}

/** Order detail page: gets one order by its order number. */
export function getOrder(orderNumber) {
  return request(`${BASE_URL}/${encodeURIComponent(orderNumber)}`)
}

/** Order history: the logged-in user's orders, newest first. The token says whose they are. */
export function getMyOrders() {
  return request(`${BASE_URL}/me`, { token: session.value?.token })
}
