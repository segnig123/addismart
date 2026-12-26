import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../services/api'
import { errorMessage } from '../utils/errors'
import { fetchAll } from '../utils/pagination'
import ProductCard from '../components/ProductCard'

function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [params, setParams] = useSearchParams()
  const selectedCategory = params.get('category') || 'all'
  const query = params.get('q') || ''
  const sort = params.get('sort') || ''

  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value && value !== 'all') next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const setSelectedCategory = (value) => setParam('category', value)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [categoryError, setCategoryError] = useState('')

  useEffect(() => {
    fetchAll(api, '/api/products/')
      .then(setProducts)
      .catch((err) => setError(errorMessage(err, 'Failed to load products.')))
      .finally(() => setLoading(false))

    // A category failure should not hide the products
    fetchAll(api, '/api/categories/')
      .then(setCategories)
      .catch((err) => setCategoryError(errorMessage(err)))
  }, [])

  const filteredProducts = products.filter((product) =>
    (selectedCategory === 'all' || product.category === Number(selectedCategory)) &&
    `${product.name} ${product.description || ''}`.toLowerCase().includes(query.trim().toLowerCase())
  )

  if (sort) {
    const direction = sort === 'price-asc' ? 1 : -1
    filteredProducts.sort((x, y) => direction * (x.price - y.price))
  }

  if (loading) {
    return <h2>Loading products...</h2>
  }

  if (error) {
    return <h2>{error}</h2>
  }

  return (
    <div className="products-page">

      <h1>Our Products</h1>

      <div className="toolbar">
        <input type="search" aria-label="Filter by name" placeholder="Filter by name"
          value={query} onChange={(e) => setParam('q', e.target.value)} />
        <select aria-label="Sort" value={sort} onChange={(e) => setParam('sort', e.target.value)}>
          <option value="">Default order</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>

      {categoryError && (
        <p className="field-error" role="alert">Categories could not be loaded. {categoryError}</p>
      )}

      <div className="category-filters">

        <button
          className={selectedCategory === 'all' ? 'active' : ''}
          onClick={() => setSelectedCategory('all')}
        >
          All Products
        </button>

        {categories.map(category => (
          <button
            key={category.id}
            className={
              selectedCategory === String(category.id) ? 'active' : ''
            }
            onClick={() => setSelectedCategory(String(category.id))}
          >
            {category.name}
          </button>
        ))}

      </div>

      <p className="product-count">
        Showing {filteredProducts.length} products
      </p>

      {filteredProducts.length === 0 ? (
        <p>No products match. Try another search or category.</p>
      ) : (
        <div className="products-grid">
          {filteredProducts.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              categories={categories}
            />
          ))}
        </div>
      )}

    </div>
  )
}

export default Products