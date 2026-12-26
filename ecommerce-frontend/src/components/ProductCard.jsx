import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { useCart } from '../context/cart-context'
import { errorMessage } from '../utils/errors'

function ProductCard({ product, categories = [] }) {
  const { isAuthenticated } = useAuth()
  const { addToCart, updating } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [status, setStatus] = useState('')

  const image = product.image || product.image_url
  const category = categories.find((c) => c.id === product.category)
  const soldOut = product.is_active === false ||
    (product.stock_quantity != null && Number(product.stock_quantity) <= 0)
  const url = `/products/${product.id}`

  const handleAdd = async () => {
    if (!isAuthenticated) return navigate('/login', { state: { from: location } })
    setStatus('')
    try {
      await addToCart(product.id, 1)
      setStatus('Added to cart')
    } catch (err) {
      setStatus(errorMessage(err))
    }
  }

  return (
    <article className="product-card">
      <Link to={url} className="product-image" tabIndex={-1}>
        {image ? <img src={image} alt={product.name} loading="lazy" /> : <span>No image</span>}
      </Link>
      <div className="product-info">
        {category && <span className="muted">{category.name}</span>}
        <h3><Link to={url}>{product.name}</Link></h3>
        {product.rating != null && <span>★ {Number(product.rating).toFixed(1)}</span>}
        <p className="product-price">${Number(product.price).toFixed(2)}</p>
        <button className="btn" onClick={handleAdd} disabled={soldOut || updating}>
          {soldOut ? 'Out of stock' : 'Add to cart'}
        </button>
        <p className="card-status" role="status">{status}</p>
      </div>
    </article>
  )
}

export default ProductCard
