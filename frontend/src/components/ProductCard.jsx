import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { useCart } from '../context/useCart.js'
import { useWishlist } from '../context/useWishlist.js'
import { formatPrice } from '../utils/formatPrice.js'
import Icon from './Icon.jsx'
import StoreImage from './StoreImage.jsx'

function ProductCard({ product, compact = false }) {
  const [adding, setAdding] = useState(false)
  const [message, setMessage] = useState('')
  const { token } = useAuth()
  const { addItem } = useCart()
  const { productIds, toggle } = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()
  const productId = product._id
  const saved = productIds.includes(productId)
  const image = product.images?.[0]
  const discount = product.compareAtPrice > product.price
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : 0

  async function handleAdd() {
    if (!token) {
      navigate('/login', { state: { from: location } })
      return
    }
    setAdding(true)
    setMessage('')
    try {
      await addItem(productId)
      setMessage('Added to bag')
      window.setTimeout(() => setMessage(''), 1800)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setAdding(false)
    }
  }

  return (
    <article className={`product-card ${compact ? 'product-card-compact' : ''}`}>
      <div className="product-image-wrap">
        <Link to={`/product/${product.slug}`} className="product-image-link" aria-label={product.name}>
          <div className={`product-image-placeholder product-tone-${(product.name.length % 5) + 1}`}>
            <StoreImage
              key={image || product._id}
              src={image}
              alt={product.name}
              fallback={product.brand?.slice(0, 1) || 'N'}
              fallbackClassName="product-initials"
            />
          </div>
        </Link>
        {product.isNew && <span className="product-badge">New</span>}
        {discount > 0 && <span className="product-discount">-{discount}%</span>}
        <button
          type="button"
          className={`product-wishlist ${saved ? 'is-saved' : ''}`}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          onClick={() => productId && toggle(productId)}
          disabled={!productId}
        >
          <Icon name="heart" size={18} />
        </button>
        <button type="button" className="quick-add-button" onClick={handleAdd} disabled={!product.stock || adding}>
          <Icon name="bag" size={16} />
          {adding ? 'Adding...' : product.stock ? 'Quick add' : 'Out of stock'}
        </button>
      </div>
      <div className="product-info">
        <div className="product-meta">
          <span>{product.brand}</span>
          {product.rating > 0 && (
            <span className="product-rating"><Icon name="star" size={13} /> {product.rating.toFixed(1)}</span>
          )}
        </div>
        <Link className="product-name" to={`/product/${product.slug}`}>{product.name}</Link>
        <div className="product-price-row">
          <strong>{formatPrice(product.price)}</strong>
          {product.compareAtPrice > product.price && <del>{formatPrice(product.compareAtPrice)}</del>}
        </div>
        <span className={`stock-label ${product.stock > 0 ? '' : 'stock-out'}`}>
          {product.stock > 0 ? 'In stock' : 'Sold out'}
        </span>
        {message && <span className="product-message" role="status">{message}</span>}
      </div>
    </article>
  )
}

export default ProductCard
