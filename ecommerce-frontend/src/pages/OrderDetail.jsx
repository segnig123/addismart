import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../services/api'
import OrderCard from '../components/OrderCard'
import { errorMessage } from '../utils/errors'

function OrderView({ id }) {
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(`/api/orders/${id}/`)
      .then(({ data }) => setOrder(data))
      .catch((err) => setError(
        err.response?.status === 404 ? 'Order not found.' : errorMessage(err)
      ))
  }, [id])

  return (
    <main className="orders-page">
      <Link to="/orders" className="back-link">Back to my orders</Link>
      {error && <p className="field-error" role="alert">{error}</p>}
      {!error && !order && <p>Loading order...</p>}
      {order && <OrderCard order={order} onChange={setOrder} detailed />}
    </main>
  )
}

// The key resets the view when the address changes to another order
function OrderDetail() {
  const { id } = useParams()
  return <OrderView key={id} id={id} />
}

export default OrderDetail
