import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import api from '../services/api'
import ProductCard from '../components/ProductCard'

import './Home.css'

function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get('/api/products/')

        const data = response.data.results ?? response.data

        setProducts(data.slice(0, 4))

      } catch (err) {
        console.error('Failed to fetch products:', err)
        setError('Unable to load featured products.')

      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  return (
    <main className="home-page">

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">

          <p className="hero-subtitle">
            WELCOME TO AddisMart 
          </p>

          <h1>
            Your Next Favorite
            <span> Is Here.</span>
          </h1>

          <p className="hero-description">
            Discover quality products at great prices.
            Find everything you need in one place.
          </p>

          <Link to="/products" className="shop-button">
            Shop Now
          </Link>

        </div>
      </section>

      {/* Featured Products Section */}
      <section className="featured-section">

        <div className="section-heading">

          <div>
            <p className="section-subtitle">
              OUR COLLECTION
            </p>

            <h2>Featured Products</h2>
          </div>

          <Link to="/products" className="view-all">
            View All Products →
          </Link>

        </div>

        {loading ? (
          <p>Loading featured products...</p>

        ) : error ? (
          <p>{error}</p>

        ) : products.length === 0 ? (
          <p>No products available.</p>

        ) : (
          <div className="featured-grid">

            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}

          </div>
        )}

      </section>

      {/* Shopping Benefits Section */}
      <section className="benefits-section">

        <div className="benefit">
          <h3>🚚 Fast Delivery</h3>
          <p>
            Convenient delivery for your orders.
          </p>
        </div>

        <div className="benefit">
          <h3>🔒 Secure Payments</h3>
          <p>
            Shop with confidence using secure payments.
          </p>
        </div>

        <div className="benefit">
          <h3>💬 Customer Support</h3>
          <p>
            We're here to help when you need us.
          </p>
        </div>

      </section>

    </main>
  )
}

export default Home