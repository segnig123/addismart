import { useEffect, useState } from 'react'
import api from '../services/api'
import ProductCard from '../components/ProductCard'
import './Products.css'

function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')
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

  const filteredProducts =
    selectedCategory === 'all'
      ? products
      : products.filter(
          product => product.category === Number(selectedCategory)
        )

  if (loading) {
    return <h2>Loading products...</h2>
  }

  if (error) {
    return <h2>{error}</h2>
  }

  return (
    <div className="products-page">

      <h1>Our Products</h1>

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
        <p>No products found in this category.</p>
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