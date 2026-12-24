// The delivery form: its fields, and the same rules the backend checks.
// The keys match CreateOrderRequest in order-checkout.

export const FIELDS = [
  { key: 'customerName', label: 'Full name', autocomplete: 'name' },
  { key: 'customerEmail', label: 'Email', type: 'email', autocomplete: 'email' },
  { key: 'customerPhone', label: 'Phone', type: 'tel', autocomplete: 'tel' },
  { key: 'shipLine1', label: 'Address line 1', autocomplete: 'address-line1' },
  { key: 'shipLine2', label: 'Address line 2 (optional)', autocomplete: 'address-line2', optional: true },
  { key: 'shipCity', label: 'City', autocomplete: 'address-level2' },
  { key: 'shipState', label: 'State', autocomplete: 'address-level1' },
  { key: 'shipPincode', label: 'Pincode', inputmode: 'numeric', autocomplete: 'postal-code' },
]

export const FORMATS = {
  customerEmail: { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email, like name@example.com' },
  customerPhone: { pattern: /^\+?[0-9]{10,15}$/, message: 'Enter a phone number with 10 to 15 digits' },
  shipPincode: { pattern: /^[0-9]{6}$/, message: 'Enter a 6-digit pincode' },
}

/** Removes extra spaces, so " 98765 43210 " becomes "9876543210". */
export function clean(details) {
  const result = {}
  for (const { key } of FIELDS) result[key] = (details[key] ?? '').trim()
  result.customerPhone = result.customerPhone.replace(/[\s-]/g, '')
  return result
}

/** Returns { fieldKey: message } for each bad field. An empty object means all good. */
export function validate(details) {
  const errors = {}
  for (const { key, label, optional } of FIELDS) {
    const value = details[key]
    if (!value) {
      if (!optional) errors[key] = `${label} is required`
    } else if (FORMATS[key] && !FORMATS[key].pattern.test(value)) {
      errors[key] = FORMATS[key].message
    }
  }
  return errors
}

/** Our friendly message for a field the backend rejected (its own can be a raw regex). */
export function backendMessage(key, message) {
  return FORMATS[key]?.message ?? message
}
