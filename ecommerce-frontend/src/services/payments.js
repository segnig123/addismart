import api from './api'

// Ask Django for a Stripe Checkout page, then send the browser there
export async function startPayment(orderId) {
  const response = await api.post('/api/payments/', { order: Number(orderId) })

  window.location.assign(response.data.checkout_url)
}
