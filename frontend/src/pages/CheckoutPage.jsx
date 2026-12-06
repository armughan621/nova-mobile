import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { createOrder } from '../api/client.js'
import { DELIVERY_FEE } from '../constants/store.js'
import { formatPrice } from '../utils/formatPrice.js'
import StoreImage from '../components/StoreImage.jsx'
import { useAuth } from '../context/useAuth.js'
import { useCart } from '../context/useCart.js'

const cities = [
  'Islamabad', 'Rawalpindi', 'Lahore', 'Karachi', 'Peshawar', 'Faisalabad',
  'Multan', 'Quetta', 'Sialkot', 'Gujranwala', 'Bahawalpur', 'Sargodha',
  'Sukkur', 'Jhang', 'Sheikhupura', 'Rahim Yar Khan', 'Mardan', 'Kasur',
  'Okara', 'Dera Ghazi Khan', 'Wah Cantt',
]

function CheckoutPage() {
  const { token } = useAuth()
  const { items, subtotal, refreshCart } = useCart()
  const [form, setForm] = useState({ fullName: '', phoneNumber: '', city: '', address: '', deliveryInstructions: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  if (!token) return <Navigate to="/login" replace state={{ from: { pathname: '/checkout' } }} />
  if (!items.length) return <Navigate to="/cart" replace />

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function submitOrder(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const { order } = await createOrder(token, form)
      await refreshCart()
      navigate('/orders', { replace: true, state: { orderNumber: order.orderNumber } })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="store-container checkout-page">
      <div className="page-heading"><span className="eyebrow">ALMOST YOURS</span><h1>Checkout</h1><p>We’ll get your essentials on their way.</p></div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={submitOrder}>
          <div className="checkout-section-heading"><span>01</span><div><h2>Delivery details</h2><p>Where should we send your order?</p></div></div>
          {error && <p className="api-notice" role="alert">{error}</p>}
          <label className="form-field">Full name<input name="fullName" value={form.fullName} onChange={updateField} required minLength="2" maxLength="80" autoComplete="name" /></label>
          <div className="form-grid">
            <label className="form-field">Phone number<input name="phoneNumber" value={form.phoneNumber} onChange={updateField} required inputMode="numeric" pattern="[0-9]{11}" maxLength="11" placeholder="03XXXXXXXXX" autoComplete="tel" /></label>
            <label className="form-field">City<select name="city" value={form.city} onChange={updateField} required><option value="">Select your city</option>{cities.map((city) => <option key={city}>{city}</option>)}</select></label>
          </div>
          <label className="form-field">Street address<input name="address" value={form.address} onChange={updateField} required maxLength="100" autoComplete="street-address" placeholder="House number, street, area" /></label>
          <label className="form-field">Delivery instructions <span className="optional-label">Optional</span><textarea name="deliveryInstructions" value={form.deliveryInstructions} onChange={updateField} maxLength="100" rows="3" placeholder="Anything our rider should know?" /></label>
          <div className="checkout-section-heading payment-heading"><span>02</span><div><h2>Payment</h2><p>Simple, secure, and ready when it arrives.</p></div></div>
          <div className="payment-option"><span className="radio-dot" /><span><strong>Cash on delivery</strong><small>Pay in cash when your order reaches you.</small></span><span className="cod-label">COD</span></div>
          <button type="submit" className="button button-dark place-order-button" disabled={submitting}>{submitting ? 'Placing your order...' : 'Place order'} <span>{formatPrice(subtotal + DELIVERY_FEE)}</span></button>
          <Link className="text-link" to="/cart">Back to bag</Link>
        </form>
        <aside className="order-summary checkout-summary">
          <h2>Your order</h2>
          {items.map(({ product, quantity }) => (
            <div className="checkout-item" key={product?._id}>
              <div className="checkout-item-image">
                <StoreImage src={product?.images?.[0]} alt="" fallback={product?.brand?.slice(0, 1) || 'N'} fallbackClassName="checkout-image-fallback" />
                <span>{quantity}</span>
              </div>
              <div><strong>{product?.name}</strong><small>{product?.brand}</small></div>
              <strong>{formatPrice((product?.price || 0) * quantity)}</strong>
            </div>
          ))}
          <div className="summary-row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
          <div className="summary-row"><span>Delivery</span><strong>{formatPrice(DELIVERY_FEE)}</strong></div>
          <div className="summary-total"><span>Total</span><strong>{formatPrice(subtotal + DELIVERY_FEE)}</strong></div>
          <p className="summary-note">Your order is reserved after confirmation. Our team may contact you to verify delivery details.</p>
        </aside>
      </div>
    </div>
  )
}

export default CheckoutPage
