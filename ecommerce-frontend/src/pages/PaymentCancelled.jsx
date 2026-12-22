import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../services/api'
import { useCart } from '../context/CartContext'
import { errorMessage, startPayment } from '../services/payments'
import './Checkout.css'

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
      await fetchCart({ silent: true })
      navigate('/cart')
    })

  return (
    <main className="checkout-status">
      <h2>Payment not completed</h2>
      <p>Your cart is saved. The items are reserved while this order is open.</p>
      {error && <p className="field-error">{error}</p>}
      <div className="payment-actions">
        <button onClick={resume} disabled={busy}>Resume payment</button>
        <button onClick={cancel} disabled={busy}>Cancel order</button>
      </div>
    </main>
  )
}

export default PaymentCancelled
