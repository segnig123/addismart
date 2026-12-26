import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import OrderCard from '../components/OrderCard'
import { errorMessage } from '../utils/errors'
import { fetchAll } from '../utils/pagination'

function Orders() {
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    fetchAll(api, '/api/orders/')
      .then(setOrders)
      .catch((err) => setError(errorMessage(err, 'Could not load your orders.')))
  }, [attempt])

  const retry = () => {
    setError('')
    setAttempt((n) => n + 1)
  }

  const update = (changed) =>
    setOrders((current) => current.map((o) => (o.id === changed.id ? changed : o)))

  if (error) {
    return (
      <main className="checkout-status">
        <p className="field-error" role="alert">{error}</p>
        <button onClick={retry}>Try again</button>
      </main>
    )
  }

  if (!orders) return <h2 className="checkout-status">Loading your orders...</h2>

  return (
    <main className="orders-page">
      <h1>My Orders</h1>
      {orders.length === 0 ? (
        <div className="empty-cart">
          <h2>No orders yet</h2>
          <Link to="/products" className="shop-button">Start Shopping</Link>
        </div>
      ) : (
        orders.map((order) => <OrderCard key={order.id} order={order} onChange={update} />)
      )}
    </main>
  )
}

export default Orders
