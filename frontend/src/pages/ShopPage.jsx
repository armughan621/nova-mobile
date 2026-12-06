import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { getCategories, getProducts } from '../api/client.js'
import Icon from '../components/Icon.jsx'
import ProductCard from '../components/ProductCard.jsx'
import SectionTitle from '../components/SectionTitle.jsx'

const EMPTY_PRODUCTS = []

function ShopPage() {
  const { slug } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const [result, setResult] = useState(null)
  const [sort, setSort] = useState('featured')
  const [inStock, setInStock] = useState(false)
  const search = searchParams.get('search') || ''
  const filter = searchParams.get('filter') || ''
  const category = slug || searchParams.get('category') || ''
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const [priceRange, setPriceRange] = useState({ min: minPrice, max: maxPrice })
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    Promise.all([getCategories(), getProducts({
      category,
      search,
      minPrice,
      maxPrice,
      inStock: inStock ? 'true' : undefined,
    })])
      .then(([categoryData, productData]) => {
        if (!active) return
        let nextProducts = productData.products || []
        if (filter === 'bestseller') nextProducts = [...nextProducts].sort((a, b) => b.rating - a.rating)
        setResult({
          key: `${category}|${search}|${minPrice}|${maxPrice}|${inStock}|${filter}`,
          categories: categoryData.categories || [],
          products: nextProducts,
        })
      })
      .catch((requestError) => {
        if (active) {
          setResult({
            key: `${category}|${search}|${minPrice}|${maxPrice}|${inStock}|${filter}`,
            categories: [],
            products: [],
            error: requestError.message,
          })
        }
      })
    return () => { active = false }
  }, [category, search, minPrice, maxPrice, inStock, filter])

  const requestKey = `${category}|${search}|${minPrice}|${maxPrice}|${inStock}|${filter}`
  const currentResult = result?.key === requestKey ? result : null
  const categories = currentResult?.categories || []
  const products = currentResult ? currentResult.products : EMPTY_PRODUCTS
  const loading = !currentResult
  const error = currentResult?.error || ''
  const selectedCategory = categories.find((item) => item.slug === category)
  const visibleProducts = useMemo(() => {
    const sorted = [...products]
    if (sort === 'price-low') sorted.sort((a, b) => a.price - b.price)
    if (sort === 'price-high') sorted.sort((a, b) => b.price - a.price)
    if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating)
    return sorted
  }, [products, sort])

  function applyPrice(event) {
    event.preventDefault()
    const next = new URLSearchParams(searchParams)
    if (priceRange.min) next.set('minPrice', priceRange.min)
    else next.delete('minPrice')
    if (priceRange.max) next.set('maxPrice', priceRange.max)
    else next.delete('maxPrice')
    setSearchParams(next)
  }

  function chooseCategory(event) {
    const next = new URLSearchParams(searchParams)
    if (event.target.value) next.set('category', event.target.value)
    else next.delete('category')
    navigate(`/shop${next.size ? `?${next.toString()}` : ''}`)
  }

  return (
    <div className="store-container shop-page">
      <div className="page-kicker"><span>THE NOVA EDIT</span><span className="breadcrumb-separator">/</span><span>{selectedCategory?.name || 'Shop all'}</span></div>
      <SectionTitle
        eyebrow={filter === 'new' ? 'JUST ARRIVED' : filter === 'bestseller' ? 'COMMUNITY FAVORITES' : 'FIND YOUR EVERYDAY'}
        title={selectedCategory?.name || (search ? `Results for “${search}”` : filter === 'new' ? 'New arrivals' : filter === 'bestseller' ? 'Best sellers' : 'Shop all essentials')}
        description="Considered accessories for better sound, smarter charging, and a more thoughtful everyday setup."
      />
      <div className="shop-layout">
        <aside className="shop-sidebar">
          <div className="filter-heading"><Icon name="filter" size={18} /><strong>Filter & refine</strong></div>
          <label className="filter-label" htmlFor="category-select">Category</label>
          <select id="category-select" value={category} onChange={chooseCategory}>
            <option value="">All categories</option>
            {categories.map((item) => <option value={item.slug} key={item._id || item.slug}>{item.name}</option>)}
          </select>

          <form className="price-filter" onSubmit={applyPrice}>
            <span className="filter-label">Price range</span>
            <div className="price-inputs">
              <label>
                <span>Min</span>
                <input type="number" min="0" placeholder="0" value={priceRange.min} onChange={(event) => setPriceRange({ ...priceRange, min: event.target.value })} />
              </label>
              <label>
                <span>Max</span>
                <input type="number" min="0" placeholder="Any" value={priceRange.max} onChange={(event) => setPriceRange({ ...priceRange, max: event.target.value })} />
              </label>
            </div>
            <button type="submit" className="button button-dark filter-apply">Apply price</button>
          </form>

          <label className="stock-filter">
            <input type="checkbox" checked={inStock} onChange={(event) => setInStock(event.target.checked)} />
            <span>Available now</span>
          </label>
          {(search || category || minPrice || maxPrice || filter) && (
            <button
              type="button"
              className="clear-filters"
              onClick={() => {
                navigate('/shop')
                setInStock(false)
                setPriceRange({ min: '', max: '' })
              }}
            >
              Clear all filters
            </button>
          )}
        </aside>

        <section className="shop-results" aria-live="polite">
          <div className="results-toolbar">
            <span>{loading ? 'Finding your essentials...' : `${visibleProducts.length} ${visibleProducts.length === 1 ? 'product' : 'products'}`}</span>
            <label>
              <span>Sort by</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products">
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="rating">Top rated</option>
              </select>
            </label>
          </div>
          {error && <p className="api-notice" role="alert">Could not load products: {error}</p>}
          {loading ? (
            <div className="product-grid">
              {[1, 2, 3, 4].map((item) => <div className="product-skeleton" key={item} />)}
            </div>
          ) : visibleProducts.length ? (
            <div className="product-grid">
              {visibleProducts.map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          ) : (
            <div className="shop-empty">
              <div className="catalog-empty-mark"><Icon name="search" size={23} /></div>
              <h2>No matches, just yet.</h2>
              <p>{error ? 'Check that the API server is running and try again.' : 'Try a different search or clear a filter to see more of the collection.'}</p>
              <button type="button" className="button button-dark" onClick={() => { setSearchParams({}); setInStock(false) }}>See all products</button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default ShopPage
