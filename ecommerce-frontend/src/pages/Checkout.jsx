import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './Checkout.css'

const price = (value) => `$${Number(value).toFixed(2)}`

function validate({ shipping_address, shipping_phone }) {
  const errors = {}
  const phone = shipping_phone.trim()

  if (!shipping_address.trim()) {
    errors.shipping_address = 'Enter your full shipping address.'
  }
  // Django allows at most 20 characters
  if (!/^\+?[\d\s-]{7,20}$/.test(phone) || phone.length > 20) {
    errors.shipping_phone = 'Enter a phone number like +251900000000.'
  }
  return errors
}

function Checkout() {
  const { cart, loading, updating, error } = useCart()
  const [form, setForm] = useState({ shipping_address: '', shipping_phone: '' })
  const [errors, setErrors] = useState({})
  const [ready, setReady] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setReady(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    // Lesson 3 replaces this with the order request
    setReady(Object.keys(found).length === 0)
  }

  // A cart from Django has an id; until then it has not loaded
  if (loading || (!cart.id && !error)) {
    return <h2 className="checkout-status">Loading your order...</h2>
  }

  if (!cart.id) {
    return <p className="checkout-status">{error}</p>
  }

  if (cart.items.length === 0) {
    return (
      <div className="checkout-status">
        <h2>Your cart is empty</h2>
        <Link to="/products">Browse products</Link>
      </div>
    )
  }

  const blocked = cart.items.some(
    ({ product, quantity }) =>
      !product.is_active || quantity > product.stock_quantity
  )

  return (
    <main className="checkout-page">
      <h1>Checkout</h1>

      <div className="checkout-layout">
        <form className="checkout-card" onSubmit={handleSubmit} noValidate>
          <h2>Shipping information</h2>

          <label htmlFor="shipping_address">Full shipping address</label>
          <textarea
            id="shipping_address"
            name="shipping_address"
            rows="4"
            autoComplete="street-address"
            value={form.shipping_address}
            onChange={handleChange}
            aria-invalid={Boolean(errors.shipping_address)}
          />
          {errors.shipping_address && (
            <p className="field-error">{errors.shipping_address}</p>
          )}

          <label htmlFor="shipping_phone">Phone number</label>
          <input
            id="shipping_phone"
            name="shipping_phone"
            type="tel"
            maxLength="20"
            autoComplete="tel"
            value={form.shipping_phone}
            onChange={handleChange}
            aria-invalid={Boolean(errors.shipping_phone)}
          />
          {errors.shipping_phone && (
            <p className="field-error">{errors.shipping_phone}</p>
          )}

          {blocked && (
            <p className="field-error">
              Some items are unavailable. <Link to="/cart">Update your cart</Link>.
            </p>
          )}

          <button type="submit" disabled={updating || blocked}>
            Place order
          </button>

          {ready && (
            <p role="status">
              Details look good. Ordering is not connected yet.
            </p>
          )}
        </form>

        <aside className="checkout-card">
          <h2>Order summary</h2>
          <ul>
            {cart.items.map(({ id, product, quantity, subtotal }) => {
              const image = product.image || product.image_url
              return (
                <li key={id}>
                  {image ? <img src={image} alt="" /> : <span className="no-image" />}
                  <div>
                    <strong>{product.name}</strong>
                    <span>{price(product.price)} × {quantity}</span>
                  </div>
                  <span>{price(subtotal)}</span>
                </li>
              )
            })}
          </ul>
          <p className="checkout-total">
            <span>Total</span>
            <span>{price(cart.total)}</span>
          </p>
        </aside>
      </div>
    </main>
  )
}

export default Checkout
