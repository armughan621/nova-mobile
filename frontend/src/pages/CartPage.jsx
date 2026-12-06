import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DELIVERY_FEE } from '../constants/store.js'
import Icon from '../components/Icon.jsx'
import { formatPrice } from '../utils/formatPrice.js'
import StoreImage from '../components/StoreImage.jsx'
import { useAuth } from '../context/useAuth.js'
import { useCart } from '../context/useCart.js'

function CartPage() {
  const { token } = useAuth()
  const { items, subtotal, loading, error, changeQuantity, removeItem } = useCart()
  const [actionError, setActionError] = useState('')

  async function update(productId, action) {
    const item = items.find((entry) => entry.product?._id === productId)
    if (!item) return
    setActionError('')
    try {
      if (action === 'remove') await removeItem(productId)
      else await changeQuantity(productId, item.quantity + action)
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  if (!token) {
    return (
      <div className="store-container cart-page">
        <div className="page-heading"><span className="eyebrow">YOUR EDIT</span><h1>Your shopping bag</h1></div>
        <div className="shop-empty">
          <div className="catalog-empty-mark"><Icon name="bag" size={23} /></div>
          <h2>Sign in to see your bag.</h2>
          <p>Your cart is linked to your account, so your picks stay with you.</p>
          <Link className="button button-dark" to="/login" state={{ from: { pathname: '/cart' } }}>Sign in to continue</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="store-container cart-page">
      <div className="page-heading"><span className="eyebrow">YOUR EDIT</span><h1>Your shopping bag</h1><p>A good setup starts with the little things.</p></div>
      {error && <p className="api-notice" role="alert">{error}</p>}
      {actionError && <p className="api-notice" role="alert">{actionError}</p>}
      {loading ? <div className="page-state">Loading your bag...</div> : items.length ? (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map(({ product, quantity }) => (
              <article className="cart-item" key={product?._id}>
                <Link to={product?.slug ? `/product/${product.slug}` : '/shop'} className="cart-item-image">
                  <StoreImage src={product?.images?.[0]} alt={product?.name} fallback={product?.brand?.slice(0, 1) || 'N'} fallbackClassName="cart-image-fallback" />
                </Link>
                <div className="cart-item-copy">
                  <span className="eyebrow">{product?.brand}</span>
                  <Link to={product?.slug ? `/product/${product.slug}` : '/shop'} className="cart-item-name">{product?.name || 'Unavailable product'}</Link>
                  <span className={`stock-label ${product?.stock > 0 ? '' : 'stock-out'}`}>{product?.stock > 0 ? 'In stock' : 'Check availability'}</span>
                  <div className="cart-item-controls">
                    <div className="quantity-control">
                      <button type="button" aria-label="Decrease quantity" onClick={() => update(product._id, quantity === 1 ? 'remove' : -1)}><Icon name="minus" size={15} /></button>
                      <span>{quantity}</span>
                      <button type="button" aria-label="Increase quantity" onClick={() => update(product._id, 1)} disabled={quantity >= product.stock}><Icon name="plus" size={15} /></button>
                    </div>
                    <button className="remove-item" type="button" onClick={() => update(product._id, 'remove')}>Remove</button>
                  </div>
                </div>
                <strong className="cart-item-price">{formatPrice((product?.price || 0) * quantity)}</strong>
              </article>
            ))}
            <Link className="text-link continue-shopping" to="/shop"><Icon name="chevronLeft" size={16} /> Continue shopping</Link>
          </div>
          <aside className="order-summary">
            <h2>Order summary</h2>
            <div className="summary-row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
            <div className="summary-row"><span>Delivery</span><strong>{formatPrice(DELIVERY_FEE)}</strong></div>
            <div className="summary-total"><span>Estimated total</span><strong>{formatPrice(subtotal + DELIVERY_FEE)}</strong></div>
            <p className="summary-note">Cash on delivery is available at checkout. Final totals are confirmed when your order is placed.</p>
            <Link className="button button-dark summary-checkout" to="/checkout">Continue to checkout <Icon name="arrow" size={17} /></Link>
            <div className="summary-secure"><Icon name="shield" size={16} /> Safe, simple, secure checkout</div>
          </aside>
        </div>
      ) : (
        <div className="shop-empty">
          <div className="catalog-empty-mark"><Icon name="bag" size={23} /></div>
          <h2>Your bag is taking a breather.</h2>
          <p>Once you find something you love, it’ll be right here.</p>
          <Link className="button button-dark" to="/shop">Explore the collection</Link>
        </div>
      )}
    </div>
  )
}

export default CartPage
