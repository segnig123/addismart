import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'

import api from '../services/api'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

import './ProductDetails.css'

function ProductDetails() {
  const { id } = useParams()

  const { addToCart, updating } = useCart()
  const { isAuthenticated } = useAuth()

  const [product, setProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true)
        setError('')
        setQuantity(1)

        const response = await api.get(`/api/products/${id}/`)

        setProduct(response.data)

      } catch (err) {
        console.error('Product fetching error:', err)
        setError('Unable to load product details.')

      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

  const handleAddToCart = async () => {
    setMessage('')
    setError('')

    try {
      await addToCart(product.id, quantity)

      setMessage('Product successfully added to your cart!')

    } catch (err) {
      console.error('Add to cart error:', err)

      setError(
        typeof err.response?.data === 'object'
          ? Object.values(err.response.data).flat().join(' ')
          : 'Unable to add product to cart.'
      )
    }
  }

  if (loading) {
    return <h2 className="product-status">Loading product...</h2>
  }

  if (error && !product) {
    return <h2 className="product-status">{error}</h2>
  }

  if (!product) {
    return <h2 className="product-status">Product not found.</h2>
  }

  const image = product.image || product.image_url

  const stock = product.stock_quantity
  const inStock = product.is_active !== false &&
    (stock == null || Number(stock) > 0)

  return (
    <main className="product-details-page">

      <div className="product-details-container">

        {/* Product Image */}
        <div className="details-image">

          {image ? (
            <img src={image} alt={product.name} />
          ) : (
            <div className="no-image">
              No Image Available
            </div>
          )}

        </div>

        {/* Product Information */}
        <div className="details-info">

          <p className="details-label">
            PRODUCT DETAILS
          </p>

          <h1>{product.name}</h1>

          <p className="details-price">
            ${Number(product.price).toFixed(2)}
          </p>

          <div className="details-divider"></div>

          <h3>Description</h3>

          <p className="details-description">
            {product.description || 'No description available.'}
          </p>

          <p className={`stock-status ${inStock ? 'in-stock' : 'out-of-stock'}`}>
            {inStock
              ? stock == null
                ? 'In Stock'
                : `In Stock (${stock} available)`
              : 'Out of Stock'}
          </p>

          {/* Quantity Selector */}
          {inStock && (
            <div className="quantity-selector">

              <label>Quantity:</label>

              <button
                type="button"
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                disabled={quantity <= 1}
              >
                −
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                onClick={() => setQuantity(q =>
                  Math.min(stock == null ? q + 1 : Number(stock), q + 1)
                )}
                disabled={stock != null && quantity >= Number(stock)}
              >
                +
              </button>

            </div>
          )}

          {/* Add to Cart */}
          {isAuthenticated ? (

            <button
              className="add-cart-button"
              onClick={handleAddToCart}
              disabled={!inStock || updating}
            >
              {updating
                ? 'Adding...'
                : 'Add to Cart'}
            </button>

          ) : (

            <Link to="/login" className="add-cart-button login-to-buy">
              Login to Add to Cart
            </Link>

          )}

          {message && (
            <p className="cart-success">{message}</p>
          )}

          {error && (
            <p className="cart-error">{error}</p>
          )}

          {message && (
            <Link to="/cart" className="view-cart-link">
              View Shopping Cart →
            </Link>
          )}

        </div>

      </div>

    </main>
  )
}

export default ProductDetails