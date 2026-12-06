import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts } from '../api/client.js'
import ProductCard from '../components/ProductCard.jsx'
import SectionTitle from '../components/SectionTitle.jsx'
import { useWishlist } from '../context/useWishlist.js'

function WishlistPage() {
  const { productIds } = useWishlist()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getProducts()
      .then(({ products: catalog = [] }) => {
        if (active) setProducts(catalog.filter((product) => productIds.includes(product._id)))
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [productIds])

  return (
    <div className="store-container wishlist-page">
      <SectionTitle eyebrow="SAVED FOR LATER" title="Your wishlist" description="A little collection of things you’ve had your eye on." />
      {error && <p className="api-notice" role="alert">{error}</p>}
      {loading ? <div className="page-state">Loading your wishlist...</div> : products.length ? (
        <div className="product-grid">{products.map((product) => <ProductCard key={product._id} product={product} />)}</div>
      ) : (
        <div className="shop-empty">
          <h2>Nothing saved just yet.</h2><p>Tap the heart on anything you love and it’ll be waiting here.</p>
          <Link className="button button-dark" to="/shop">Find your favorites</Link>
        </div>
      )}
    </div>
  )
}

export default WishlistPage
