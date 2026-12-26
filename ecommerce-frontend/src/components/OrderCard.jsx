import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { startPayment } from '../services/payments'
import { useCart } from '../context/cart-context'
import { errorMessage } from '../utils/errors'
import { canCancel, canPay, orderLabel, paymentLabel, price } from '../utils/orders'

function OrderCard({ order, onChange, detailed = false }) {
  const { fetchCart } = useCart()
  const [busy, setBusy] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')

  // After a failure the order may have changed (expired, or already paid)
  const reload = () =>
    api.get(`/api/orders/${order.id}/`)
      .then(({ data }) => onChange(data))
      .catch(() => {})

  const pay = async () => {
    setBusy('pay')
    setError('')
    try {
      // Reuses this order and its open Stripe session, so nothing is duplicated
      await startPayment(order.id)
    } catch (err) {
      setError(errorMessage(err))
      await reload()
      setBusy('')
    }
  }

  const cancel = async () => {
    setBusy('cancel')
    setError('')
    try {
      const { data } = await api.post(`/api/orders/${order.id}/cancel/`)
      onChange(data)
      fetchCart().catch(() => {})
    } catch (err) {
      setError(errorMessage(err))
      await reload()
    }
    setConfirming(false)
    setBusy('')
  }

  return (
    <article className="order-card">
      <header className="order-head">
        <div>
          <h2>Order #{order.id}</h2>
          <p className="muted">
            {new Date(order.created_at).toLocaleString()} · Ref {order.order_number}
          </p>
        </div>
        <div className="order-badges">
          <span className={`status status-${order.status}`}>{orderLabel(order.status)}</span>
          <span className="status">{paymentLabel(order.payment_status)}</span>
        </div>
      </header>

      <ul className="order-items">
        {order.items.map((item) => (
          <li key={item.id}>
            <span>
              {item.product ? (
                <Link to={`/products/${item.product}`}>{item.product_name}</Link>
              ) : item.product_name}
              <span className="muted"> {price(item.unit_price)} × {item.quantity}</span>
            </span>
            <span>{price(item.subtotal)}</span>
          </li>
        ))}
      </ul>

      {detailed && (
        <dl className="order-shipping">
          <dt>Shipping address</dt>
          <dd>{order.shipping_address}</dd>
          <dt>Phone</dt>
          <dd>{order.shipping_phone}</dd>
        </dl>
      )}

      <p className="order-total"><span>Total</span><span>{price(order.total_amount)}</span></p>

      {error && <p className="field-error" role="alert">{error}</p>}

      <div className="order-actions">
        {canPay(order) && (
          <button onClick={pay} disabled={Boolean(busy)}>
            {busy === 'pay' ? 'Opening payment...' : 'Pay now'}
          </button>
        )}
        {canCancel(order) && !confirming && (
          <button className="secondary" onClick={() => setConfirming(true)} disabled={Boolean(busy)}>
            Cancel order
          </button>
        )}
        {confirming && (
          <>
            <button className="danger" onClick={cancel} disabled={Boolean(busy)}>
              {busy === 'cancel' ? 'Cancelling...' : 'Yes, cancel it'}
            </button>
            <button className="secondary" onClick={() => setConfirming(false)} disabled={Boolean(busy)}>
              Keep order
            </button>
          </>
        )}
        {!detailed && <Link to={`/orders/${order.id}`}>View details</Link>}
      </div>
    </article>
  )
}

export default OrderCard
