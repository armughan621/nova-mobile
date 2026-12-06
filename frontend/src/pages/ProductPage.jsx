import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { getProducts } from '../api/client.js'
import Icon from '../components/Icon.jsx'
import ProductCard from '../components/ProductCard.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import StoreImage from '../components/StoreImage.jsx'
import { useAuth } from '../context/useAuth.js'
import { useCart } from '../context/useCart.js'
import { useWishlist } from '../context/useWishlist.js'
import { formatPrice } from '../utils/formatPrice.js'

function ProductPage() {
  const { slug } = useParams()
  const [pageData, setPageData] = useState(null)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState('')
  const { token } = useAuth()
  const { addItem } = useCart()
  const { productIds, toggle } = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    let active = true
    getProducts()
      .then(({ products = [] }) => {
        if (!active) return
        const found = products.find((item) => item.slug === slug)
        if (!found) {
          setPageData({ slug, product: null, error: 'We couldn’t find that product in the current catalog.' })
          return
        }
        const related = products.filter((item) => item._id !== found._id && item.category?.slug === found.category?.slug).slice(0, 4)
        setPageData({ slug, product: found, related })
      })
      .catch((requestError) => {
        if (active) setPageData({ slug, product: null, error: requestError.message })
      })
    return () => { active = false }
  }, [slug])

  const currentPage = pageData?.slug === slug ? pageData : null
  const loading = !currentPage
  const product = currentPage?.product
  const related = currentPage?.related || []
  const error = currentPage?.error || ''

  async function handleAdd() {
    if (!product) return
    if (!token) {
      navigate('/login', { state: { from: location } })
      return
    }
    setMessage('')
    try {
      await addItem(product._id, quantity)
      setMessage('Added to your bag.')
    } catch (requestError) {
      setMessage(requestError.message)
    }
  }

  if (loading) return <div className="store-container page-state">Loading product details...</div>
  if (!product) {
    return (
      <div className="store-container page-state">
        <div className="shop-empty">
          <div className="catalog-empty-mark"><Icon name="box" size={23} /></div>
          <h1>That essential isn’t here.</h1>
          <p>{error}</p>
          <Link className="button button-dark" to="/shop">Back to the shop</Link>
        </div>
      </div>
    )
  }

  const images = product.images?.length ? product.images : []
  const isSaved = productIds.includes(product._id)

  return (
    <div className="store-container product-page">
      <div className="page-kicker"><Link to="/shop">Shop</Link><span className="breadcrumb-separator">/</span><span>{product.name}</span></div>
      <div className="product-detail">
        <div className="product-gallery">
          <div className="product-main-image">
            <StoreImage
              key={images[selectedImage] || product._id}
              src={images[selectedImage]}
              alt={product.name}
              fallback={product.brand?.slice(0, 1) || 'N'}
              fallbackClassName="product-initials"
            />
          </div>
          {images.length > 1 && (
            <div className="product-thumbnails">
              {images.map((image, index) => (
                <button type="button" className={index === selectedImage ? 'is-selected' : ''} key={image} onClick={() => setSelectedImage(index)}>
                  <StoreImage key={image} src={image} alt={`${product.name} view ${index + 1}`} fallback="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="product-detail-copy">
          <span className="eyebrow">{product.brand}</span>
          <h1>{product.name}</h1>
          <div className="detail-rating">
            <span className="product-rating"><Icon name="star" size={15} /> {product.rating?.toFixed(1) || 'New'}</span>
            <span>SKU {product.sku}</span>
          </div>
          <div className="detail-price">
            <strong>{formatPrice(product.price)}</strong>
            {product.compareAtPrice > product.price && <del>{formatPrice(product.compareAtPrice)}</del>}
          </div>
          <p className="product-description">{product.description}</p>
          <div className={`detail-availability ${product.stock > 0 ? '' : 'stock-out'}`}>
            <span />{product.stock > 0 ? `${product.stock} available` : 'Currently out of stock'}
          </div>
          <div className="detail-purchase">
            <div className="quantity-control" aria-label="Quantity">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((current) => Math.max(1, current - 1))}><Icon name="minus" size={16} /></button>
              <span>{quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((current) => Math.min(product.stock, current + 1))} disabled={quantity >= product.stock}><Icon name="plus" size={16} /></button>
            </div>
            <button type="button" className="button button-dark detail-add" onClick={handleAdd} disabled={!product.stock}>Add to bag <Icon name="bag" size={17} /></button>
            <button type="button" className={`icon-button detail-wishlist ${isSaved ? 'is-active' : ''}`} onClick={() => toggle(product._id)} aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}><Icon name="heart" /></button>
          </div>
          {message && <p className="form-message" role="status">{message}</p>}
          <div className="product-promises">
            <span><Icon name="truck" size={18} /> Nationwide delivery</span>
            <span><Icon name="shield" size={18} /> Cash on delivery available</span>
            <span><Icon name="support" size={18} /> Friendly support, always</span>
          </div>
          {product.category?.name && <p className="detail-category">Category <Link to={`/category/${product.category.slug}`}>{product.category.name}</Link></p>}
        </div>
      </div>
      {related.length > 0 && (
        <section className="content-section related-section">
          <SectionTitle eyebrow="MORE TO EXPLORE" title="You might also like" />
          <div className="product-grid">
            {related.map((item) => <ProductCard key={item._id} product={item} />)}
          </div>
        </section>
      )}
    </div>
  )
}

export default ProductPage
