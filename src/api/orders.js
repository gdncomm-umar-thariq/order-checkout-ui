// All calls to the order-checkout backend live here. Pages import these functions.

const BASE_URL = 'http://localhost:8080/api/orders'

/**
 * Reads the JSON answer. If the backend sent an error (400, 404, 409...),
 * throws its clean error object: { status, message, fields? }
 */
async function handle(res) {
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    throw body ?? { status: res.status, message: 'Something went wrong' }
  }
  return body
}

/** Buy Now: creates a PENDING order. Same key again returns the same order. */
export async function createOrder(order, idempotencyKey) {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify(order),
  })
  return handle(res)
}

/** Pay Now: pays for a PENDING order. simulateFailure = true makes the card decline. */
export async function payOrder(orderNumber, simulateFailure = false) {
  const res = await fetch(`${BASE_URL}/${encodeURIComponent(orderNumber)}/pay`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ simulateFailure }),
  })
  return handle(res)
}

/** Order detail page: gets one order by its order number. */
export async function getOrder(orderNumber) {
  const res = await fetch(`${BASE_URL}/${encodeURIComponent(orderNumber)}`)
  return handle(res)
}
