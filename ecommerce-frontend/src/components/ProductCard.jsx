import { Link } from 'react-router-dom'
import './ProductCard.css'

function ProductCard({ product, categories = [] }) {
  const image = product.image || product.image_url

  const category = categories.find(
    category => category.id === product.category
  )

  return (
    <div className="product-card">

      <div className="product-image">
        {image ? (
          <img src={image} alt={product.name} />
        ) : (
          <div className="no-image">No Image</div>
        )}
      </div>

      <div className="product-info">

        <span className="product-category">
          {category?.name || 'Uncategorized'}
        </span>

        <h3>{product.name}</h3>

        <p className="product-price">
          ${Number(product.price).toFixed(2)}
        </p>

        <Link
          to={`/products/${product.id}`}
          className="view-button"
        >
          View Details
        </Link>

      </div>

    </div>
  )
}

export default ProductCard