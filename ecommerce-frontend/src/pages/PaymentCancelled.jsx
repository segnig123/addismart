import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import api from '../services/api'
import { useCart } from '../context/cart-context'
import { startPayment } from '../services/payments'
import { errorMessage } from '../utils/errors'

function PaymentCancelled() {
  const [params] = useSearchParams()
  const orderId = params.get('order')
  const navigate = useNavigate()
  const { fetchCart } = useCart()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async (action) => {
    setBusy(true)
    setError('')

    try {
      await action()
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  const resume = () => run(() => startPayment(orderId))

  const cancel = () =>
    run(async () => {
      await api.post(`/api/orders/${orderId}/cancel/`)
      await fetchCart()
      navigate('/cart')
    })

  if (!orderId) {
    return (
      <main className="checkout-status">
        <h2>Payment not completed</h2>
        <Link to="/orders">See your orders</Link>
      </main>
    )
  }

  return (
    <main className="checkout-status">
      <h2>Payment not completed</h2>
      <p>Your cart is saved. The items are reserved while this order is open.</p>
      {error && <p className="field-error">{error}</p>}
      <div className="payment-actions">
        <button onClick={resume} disabled={busy}>Resume payment</button>
        <button onClick={cancel} disabled={busy}>Cancel order</button>
      </div>
      <p><Link to="/orders">See your orders</Link></p>
    </main>
  )
}

export default PaymentCancelled
