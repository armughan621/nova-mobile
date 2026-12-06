import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { apiRequest } from '../api/client.js'
import { formatPrice } from '../utils/formatPrice.js'
import { useAuth } from '../context/useAuth.js'
import StoreImage from '../components/StoreImage.jsx'

const statusNames = {
  pending: 'Awaiting confirmation',
  confirmed: 'Confirmed',
  processing: 'Being prepared',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

function OrdersPage() {
  const { token, logout } = useAuth()
  const location = useLocation()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    let active = true
    apiRequest('/orders/mine', { token })
      .then((data) => { if (active) setOrders(data.orders || []) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  if (!token) return <Navigate to="/login" replace state={{ from: location }} />

  return (
    <div className="store-container orders-page">
      <div className="page-heading orders-heading">
        <div><span className="eyebrow">THE GOOD THINGS, ON THEIR WAY</span><h1>Your orders</h1><p>Keep an eye on your latest Nova essentials.</p></div>
        <button type="button" className="button button-outline-account" onClick={logout}>Sign out</button>
      </div>
      {location.state?.orderNumber && (
        <div className="order-success" role="status">
          <span>✓</span><div><strong>Order placed. Nice choice.</strong><p>Order {location.state.orderNumber} is now in our system.</p></div>
        </div>
      )}
      {error && <p className="api-notice" role="alert">{error}</p>}
      {loading ? <div className="page-state">Loading your orders...</div> : orders.length ? (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order._id}>
              <div className="order-card-header">
                <div><span className="eyebrow">ORDER</span><strong>{order.orderNumber}</strong></div>
                <span className={`order-status status-${order.status}`}>{statusNames[order.status] || order.status}</span>
              </div>
              <div className="order-card-products">
                {order.items.map((item) => (
                  <div className="order-product" key={`${order._id}-${item.sku}`}>
                    <div className="order-product-image"><StoreImage src={item.image} alt="" fallback={item.name?.slice(0, 1) || 'N'} fallbackClassName="order-image-fallback" /></div>
                    <div><strong>{item.name}</strong><small>Qty {item.quantity} · {formatPrice(item.price)}</small></div>
                  </div>
                ))}
              </div>
              <div className="order-card-footer"><span>{new Date(order.createdAt).toLocaleDateString('en-PK', { dateStyle: 'medium' })}</span><strong>Total {formatPrice(order.total)}</strong></div>
            </article>
          ))}
        </div>
      ) : (
        <div className="shop-empty">
          <h2>No orders just yet.</h2><p>Your next everyday essential is only a little browsing away.</p>
          <Link className="button button-dark" to="/shop">Explore the collection</Link>
        </div>
      )}
    </div>
  )
}

export default OrdersPage
