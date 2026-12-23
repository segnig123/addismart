import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import api from '../services/api'
import ProductCard from '../components/ProductCard'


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

      <section className="hero">
        <div>
          <h1>Good finds, delivered to your door.</h1>
          <p>Shop AddisMart, Ethiopia’s online store, and pay securely by card.</p>
          <Link to="/products" className="btn accent">Shop now</Link>
        </div>
        <div className="hero-art">
          {products.filter((p) => p.image || p.image_url).slice(0, 3).map((p) => (
            <Link key={p.id} to={`/products/${p.id}`}>
              <img src={p.image || p.image_url} alt={p.name} />
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="featured-section">

        <div className="section-heading">

          <div>

            <h2>Featured Products</h2>
          </div>

          <Link to="/products" className="view-all">
            View All Products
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
          <h3>Fast Delivery</h3>
          <p>
            Convenient delivery for your orders.
          </p>
        </div>

        <div className="benefit">
          <h3>Secure Payments</h3>
          <p>
            Shop with confidence using secure payments.
          </p>
        </div>

        <div className="benefit">
          <h3>Customer Support</h3>
          <p>
            We're here to help when you need us.
          </p>
        </div>

      </section>

    </main>
  )
}

export default Home