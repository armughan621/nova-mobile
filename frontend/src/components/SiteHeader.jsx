import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { useCart } from '../context/useCart.js'
import { useWishlist } from '../context/useWishlist.js'
import Icon from './Icon.jsx'
import AnnouncementBar from './AnnouncementBar.jsx'

function SiteHeader() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')
  const { user } = useAuth()
  const { count } = useCart()
  const { productIds } = useWishlist()
  const navigate = useNavigate()
  const accountPath = user?.role === 'admin' ? '/admin' : '/orders'

  function submitSearch(event) {
    event.preventDefault()
    const query = search.trim()
    if (query) navigate(`/shop?search=${encodeURIComponent(query)}`)
    setSearchOpen(false)
    setMobileOpen(false)
  }

  function closeMenus() {
    setMobileOpen(false)
    setSearchOpen(false)
  }

  return (
    <>
      <AnnouncementBar />
      <header className="site-header">
        <div className="header-inner">
          <button
            type="button"
            className="icon-button mobile-menu-button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen((open) => !open)}
          >
            <Icon name={mobileOpen ? 'close' : 'menu'} />
          </button>
          <Link className="brand" to="/" onClick={closeMenus}>
            <span className="brand-dot" />
            NOVA MOBILE
          </Link>
          <nav className={`main-nav ${mobileOpen ? 'is-open' : ''}`} aria-label="Main navigation">
            <NavLink end to="/" onClick={closeMenus}>Home</NavLink>
            <NavLink to="/shop" onClick={closeMenus}>Shop all</NavLink>
            <a href="/#categories" onClick={closeMenus}>Categories</a>
            <NavLink to="/shop?filter=new" onClick={closeMenus}>New arrivals</NavLink>
            <NavLink to="/shop?filter=bestseller" onClick={closeMenus}>Best sellers</NavLink>
            <NavLink to="/about" onClick={closeMenus}>About</NavLink>
            <NavLink className="mobile-account-link" to={user ? accountPath : '/login'} onClick={closeMenus}>
              {user?.role === 'admin' ? 'Admin dashboard' : user ? 'Your account' : 'Sign in / create account'}
            </NavLink>
          </nav>
          <div className="header-actions">
            {user && (
              <Link className="header-user-name" to={accountPath} title={user.role === 'admin' ? 'Admin dashboard' : 'Your orders'}>
                {user.role === 'admin' ? 'Admin' : user.fullName.split(' ')[0]}
              </Link>
            )}
            <button
              type="button"
              className={`icon-button ${searchOpen ? 'is-active' : ''}`}
              aria-label="Search store products"
              onClick={() => setSearchOpen((open) => !open)}
            >
              <Icon name={searchOpen ? 'close' : 'search'} />
            </button>
            <Link className="icon-button wishlist-link" to="/wishlist" aria-label={`Wishlist (${productIds.length} items)`}>
              <Icon name="heart" />
              {productIds.length > 0 && <span className="action-count">{productIds.length}</span>}
            </Link>
            <Link className="icon-button account-link" to={user ? accountPath : '/login'} aria-label={user?.role === 'admin' ? 'Admin dashboard' : user ? 'Your account' : 'Sign in'}>
              <Icon name="user" />
            </Link>
            <Link className="bag-link" to="/cart" aria-label={`Shopping bag (${count} items)`}>
              <Icon name="bag" size={17} />
              <span>{count}</span>
            </Link>
          </div>
        </div>
        {searchOpen && (
          <form className="header-search" onSubmit={submitSearch}>
            <Icon name="search" />
            <input
              autoFocus
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products, brands, categories..."
              aria-label="Search products"
            />
            <button type="submit" className="button button-dark">Search</button>
          </form>
        )}
      </header>
    </>
  )
}

export default SiteHeader
