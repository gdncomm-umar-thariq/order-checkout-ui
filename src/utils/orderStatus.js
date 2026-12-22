// What to show for each order status from the backend.
//   label: short name    tone: colour (see OrderDetailView)
//   title, text: the longer message
export const ORDER_STATUS = {
  PENDING: {
    label: 'Pending',
    tone: 'waiting',
    title: 'Payment not finished',
    text: 'This order has not been paid yet.',
  },
  PAID: {
    label: 'Processing',
    tone: 'waiting',
    title: 'Payment received',
    text: 'We are confirming your order now.',
  },
  CONFIRMED: {
    label: 'Confirmed',
    tone: 'good',
    title: 'Thank you for your order!',
    text: '',
  },
  PAYMENT_FAILED: {
    label: 'Payment failed',
    tone: 'bad',
    title: 'Payment declined',
    text: 'You were not charged for this order.',
  },
  REFUNDED: {
    label: 'Refunded',
    tone: 'bad',
    title: 'Order refunded',
    text: 'This item went out of stock, so we refunded your payment.',
  },
}
