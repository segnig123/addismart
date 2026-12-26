import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../services/api'
import { useCart } from '../context/cart-context'
import { errorMessage } from '../utils/errors'

const MAX_CHECKS = 15

function PaymentSuccess() {
  const [params] = useSearchParams()
  const orderId = params.get('order')
  const { fetchCart } = useCart()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [timedOut, setTimedOut] = useState(false)

  // The webhook decides whether the order is paid, so ask Django until it knows
  useEffect(() => {
    let timer
    let stopped = false
    let checks = 0

    const check = async () => {
      try {
        const { data } = await api.get(`/api/orders/${orderId}/`)
        if (stopped) return

        setOrder(data)

        if (data.status !== 'pending') {
          fetchCart().catch(() => {})
          return
        }

        checks += 1
        if (checks < MAX_CHECKS) timer = setTimeout(check, 2000)
        else setTimedOut(true)
      } catch (err) {
        if (!stopped) setError(errorMessage(err))
      }
    }

    check()

    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [orderId, fetchCart])

  let title = 'Confirming your payment...'
  let text = 'This usually takes a few seconds.'

  if (error) {
    title = 'We could not load your order'
    text = error
  } else if (order?.status === 'cancelled') {
    title = 'This order was cancelled'
    text = 'If you were charged, please contact us for a refund.'
  } else if (order && order.status !== 'pending') {
    title = 'Payment successful'
    text = `Thank you! Order ${order.order_number} for $${Number(order.total_amount).toFixed(2)} is confirmed.`
  } else if (timedOut) {
    title = 'Still waiting for confirmation'
    text = 'Do not pay again. Refresh this page in a minute.'
  }

  return (
    <main className="checkout-status" role="status">
      <h2>{title}</h2>
      <p>{text}</p>
      {order && <p><Link to={`/orders/${order.id}`}>View your order</Link></p>}
      <Link to="/products">Continue shopping</Link>
    </main>
  )
}

export default PaymentSuccess
