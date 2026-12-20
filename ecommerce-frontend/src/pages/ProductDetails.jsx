import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import api from '../services/api'
import './ProductDetails.css'

function ProductDetails() {
  const { id } = useParams()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true)
        setError('')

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

  if (loading) {
    return <h2 className="product-status">Loading product...</h2>
  }

  if (error) {
    return <h2 className="product-status">{error}</h2>
  }

  if (!product) {
    return <h2 className="product-status">Product not found.</h2>
  }

  const image = product.image || product.image_url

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

          <button className="add-cart-button">
            Add to Cart
          </button>

        </div>

      </div>

    </main>
  )
}

export default ProductDetails