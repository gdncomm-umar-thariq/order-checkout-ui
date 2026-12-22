const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/** 39998 -> "₹39,998" */
export function formatMoney(amount) {
  return rupees.format(amount)
}
