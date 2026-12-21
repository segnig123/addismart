import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

import './Cart.css'

function Cart() {
  const {
    cart,
    loading,
    updating,
    error,
    updateCartItem,
    removeFromCart,
    clearCart,
  } = useCart()

  const items = cart.items || []

  const formatPrice = (price) => {
    return `$${Number(price).toFixed(2)}`
  }

  const handleUpdate = async (itemId, quantity) => {
    if (updating || quantity < 1) return

    try {
      await updateCartItem(itemId, quantity)
    } catch (err) {
      console.error('Quantity update failed:', err)
    }
  }

  const handleRemove = async (itemId) => {
    if (updating) return

    try {
      await removeFromCart(itemId)
    } catch (err) {
      console.error('Remove item failed:', err)
    }
  }

  const handleClearCart = async () => {
    if (updating) return

    const confirmed = window.confirm(
      'Are you sure you want to clear your cart?'
    )

    if (!confirmed) return

    try {
      await clearCart()
    } catch (err) {
      console.error('Clear cart failed:', err)
    }
  }

  if (loading) {
    return <h2 className="cart-status">Loading your cart...</h2>
  }

  return (
    <main className="cart-page">

      <h1>My Shopping Cart</h1>

      {error && (
        <div className="cart-error">
          {error}
        </div>
      )}

      {items.length === 0 ? (

        <div className="empty-cart">

          <h2>Your cart is empty</h2>

          <p>You haven't added any products yet.</p>

          <Link to="/products" className="shop-button">
            Start Shopping
          </Link>

        </div>

      ) : (

        <div className="cart-container">

          {/* Cart Items */}
          <div className="cart-items">

            {items.map((item) => {
              const product = item.product

              const image = product.image || product.image_url

              const stock = Number(product.stock_quantity)

              const available =
                product.is_active && stock > 0

              const canIncrease =
                available && item.quantity < stock

              const exceedsStock =
                item.quantity > stock

              return (
                <div className="cart-item" key={item.id}>

                  {/* Product Image */}
                  <div className="cart-item-image">

                    {image ? (
                      <img src={image} alt={product.name} />
                    ) : (
                      <span>No Image</span>
                    )}

                  </div>

                  {/* Product Information */}
                  <div className="cart-item-info">

                    <Link
                      to={`/products/${product.id}`}
                      className="cart-product-name"
                    >
                      {product.name}
                    </Link>

                    <p className="cart-item-price">
                      {formatPrice(product.price)}
                    </p>

                    {/* Availability */}
                    <p className={available ? 'item-available' : 'item-unavailable'}>
                      {available
                        ? `${stock} units available`
                        : 'Currently unavailable'}
                    </p>

                    {/* Quantity Controls */}
                    <div className="cart-quantity">

                      <button
                        onClick={() =>
                          handleUpdate(item.id, item.quantity - 1)
                        }
                        disabled={updating || item.quantity <= 1}
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() =>
                          handleUpdate(item.id, item.quantity + 1)
                        }
                        disabled={updating || !canIncrease}
                      >
                        +
                      </button>

                    </div>

                    {exceedsStock && (
                      <p className="stock-warning">
                        Please reduce the quantity to {stock} or less.
                      </p>
                    )}

                  </div>

                  {/* Subtotal */}
                  <div className="cart-item-subtotal">

                    <p>
                      {formatPrice(item.subtotal)}
                    </p>

                    <button
                      className="remove-button"
                      onClick={() => handleRemove(item.id)}
                      disabled={updating}
                    >
                      Remove
                    </button>

                  </div>

                </div>
              )
            })}

            {/* Clear Cart */}
            <button
              className="clear-cart-button"
              onClick={handleClearCart}
              disabled={updating}
            >
              Clear Cart
            </button>

          </div>

          {/* Cart Summary */}
          <aside className="cart-summary">

            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Products</span>

              <span>
                {items.reduce(
                  (total, item) => total + item.quantity,
                  0
                )}
              </span>
            </div>

            <div className="summary-row">
              <span>Subtotal</span>

              <span>{formatPrice(cart.total)}</span>
            </div>

            <div className="summary-total">
              <span>Total</span>

              <span>{formatPrice(cart.total)}</span>
            </div>

            <button
              className="checkout-button"
              disabled
            >
              Proceed to Checkout
            </button>

            <Link to="/products" className="continue-shopping">
              Continue Shopping
            </Link>

          </aside>

        </div>

      )}

    </main>
  )
}

export default Cart