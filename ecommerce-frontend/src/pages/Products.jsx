import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../services/api'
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

  useEffect(() => {
    const fetchData = async () => {
      try {
        let allProducts = []
        let nextPage = '/api/products/'

        while (nextPage) {
          const response = await api.get(nextPage)

          allProducts = [
            ...allProducts,
            ...(response.data.results ?? response.data)
          ]

          nextPage = response.data.next
            ? new URL(response.data.next).pathname +
              new URL(response.data.next).search
            : null
        }

        const categoryResponse = await api.get('/api/categories/')

        const allCategories = categoryResponse.data.results
          ?? categoryResponse.data

        setProducts(allProducts)
        setCategories(allCategories)

      } catch (err) {
        console.error('API Error:', err)
        setError('Failed to load products.')

      } finally {
        setLoading(false)
      }
    }

    fetchData()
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