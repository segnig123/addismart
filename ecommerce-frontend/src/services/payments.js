import api from './api'

// Ask Django for a Stripe Checkout page, then send the browser there
export async function startPayment(orderId) {
  const response = await api.post('/api/payments/', { order: Number(orderId) })

  window.location.assign(response.data.checkout_url)
}

export function errorMessage(error) {
  const data = error.response?.data

  if (data && typeof data === 'object') {
    return data.detail || data.error || Object.values(data).flat().join(' ')
  }

  return 'Something went wrong. Check your connection and try again.'
}
