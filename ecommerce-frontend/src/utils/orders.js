export const price = (value) => `$${Number(value).toFixed(2)}`

const ORDER_LABELS = {
  pending: 'Awaiting payment',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

const PAYMENT_LABELS = {
  unpaid: 'Not paid',
  pending: 'Not paid yet',
  succeeded: 'Paid',
  failed: 'Payment failed',
  cancelled: 'Payment cancelled',
  refunded: 'Refunded',
}

export const orderLabel = (status) => ORDER_LABELS[status] ?? status
export const paymentLabel = (status) => PAYMENT_LABELS[status] ?? status

// The backend only lets customers cancel unpaid orders
export const canCancel = (order) => order.status === 'pending'
export const canPay = (order) =>
  order.status === 'pending' && order.payment_status !== 'succeeded'
