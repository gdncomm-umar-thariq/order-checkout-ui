// Remembers the idempotency key for the order being placed.
//
// Same order again (double click, retry, page refresh) -> same key -> no second order.
// Anything changed (quantity, address...)              -> new key  -> a new order.

const STORAGE_KEY = 'checkout-attempt'

/** The last unfinished attempt: { key, order }, or null. */
export function loadAttempt() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

/** Gives the idempotency key to send with this order. */
export function keyFor(order) {
  const last = loadAttempt()
  if (last && JSON.stringify(last.order) === JSON.stringify(order)) return last.key

  const key = crypto.randomUUID()
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ key, order }))
  return key
}

/** Call when the order is finished (confirmed, refunded or declined). */
export function clearAttempt() {
  sessionStorage.removeItem(STORAGE_KEY)
}
