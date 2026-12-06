import { Fragment, useEffect, useState } from 'react'
import { Link, Navigate, NavLink, useLocation } from 'react-router-dom'
import { apiRequest } from '../api/client.js'
import Icon from '../components/Icon.jsx'
import StoreImage from '../components/StoreImage.jsx'
import { useAuth } from '../context/useAuth.js'
import { formatPrice } from '../utils/formatPrice.js'

const sections = {
  overview: { title: 'Overview', description: 'A clear view of your store, orders, and customers.' },
  products: { title: 'Products', description: 'Manage your catalog, pricing, and stock.' },
  categories: { title: 'Categories', description: 'Organize products into active collections.' },
  orders: { title: 'Orders', description: 'Review customer orders and keep their status up to date.' },
  customers: { title: 'Customers', description: 'View accounts and manage customer access.' },
}

const orderStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']

function AdminPage() {
  const { token, user, logout } = useAuth()
  const location = useLocation()
  const sectionKey = location.pathname.split('/')[2] || 'overview'
  const section = sections[sectionKey]

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (user?.role !== 'admin') {
    return (
      <div className="admin-access-denied">
        <span className="eyebrow">ADMIN ACCESS ONLY</span>
        <h1>This area is for store administrators.</h1>
        <p>Your account does not have permission to open the dashboard.</p>
        <div>
          <Link className="button button-dark" to="/">Back to storefront</Link>
          <button type="button" className="button button-outline-account" onClick={logout}>Sign out</button>
        </div>
      </div>
    )
  }

  if (!section) return <Navigate to="/admin" replace />

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <Link className="admin-brand" to="/admin"><span>N.</span> NOVA MOBILE <small>ADMIN</small></Link>
        <div className="admin-topbar-actions">
          <span>{user.fullName}</span>
          <Link to="/" className="admin-store-link">View storefront <Icon name="arrow" size={16} /></Link>
          <button type="button" className="admin-signout" onClick={logout}>Sign out</button>
        </div>
      </header>
      <div className="admin-workspace">
        <aside className="admin-sidebar" aria-label="Admin navigation">
          <span className="admin-sidebar-label">WORKSPACE</span>
          {Object.entries(sections).map(([key, item]) => (
            <NavLink
              key={key}
              end={key === 'overview'}
              to={key === 'overview' ? '/admin' : `/admin/${key}`}
              className={({ isActive }) => `admin-nav-link${isActive ? ' is-active' : ''}`}
            >
              <span className="admin-nav-mark">{key === 'overview' ? '01' : key === 'products' ? '02' : key === 'categories' ? '03' : key === 'orders' ? '04' : '05'}</span>
              {item.title}
            </NavLink>
          ))}
          <div className="admin-sidebar-note">
            <strong>Good tech. No guesswork.</strong>
            <span>Store operations, all in one place.</span>
          </div>
        </aside>
        <main className="admin-main">
          <div className="admin-page-heading">
            <div>
              <span className="eyebrow">NOVA MOBILE · ADMIN</span>
              <h1>{section.title}</h1>
              <p>{section.description}</p>
            </div>
            <span className="admin-date">{new Date().toLocaleDateString('en-PK', { dateStyle: 'medium' })}</span>
          </div>
          {sectionKey === 'overview' && <OverviewSection token={token} />}
          {sectionKey === 'products' && <ProductsSection token={token} />}
          {sectionKey === 'categories' && <CategoriesSection token={token} />}
          {sectionKey === 'orders' && <OrdersSection token={token} />}
          {sectionKey === 'customers' && <CustomersSection token={token} currentUserId={user.id} />}
        </main>
      </div>
    </div>
  )
}

function OverviewSection({ token }) {
  const [stats, setStats] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/admin/stats', { token }),
      apiRequest('/orders', { token }),
    ])
      .then(([statsData, ordersData]) => {
        if (!active) return
        setStats(statsData.stats)
        setOrders((ordersData.orders || []).slice(0, 5))
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  if (loading) return <div className="admin-state">Loading your store overview…</div>
  if (error) return <p className="api-notice" role="alert">{error}</p>

  const cards = [
    { label: 'Total orders', value: stats?.totalOrders ?? 0, note: 'All time' },
    { label: 'Orders today', value: stats?.todayOrders ?? 0, note: 'Since midnight UTC' },
    { label: 'Active products', value: stats?.totalProducts ?? 0, note: 'Available in the store' },
    { label: 'Customers', value: stats?.totalUsers ?? 0, note: 'Registered accounts' },
  ]

  return (
    <div className="admin-content-stack">
      <div className="admin-stat-grid">
        {cards.map((card, index) => (
          <article className="admin-stat-card" key={card.label}>
            <span className="admin-stat-index">0{index + 1}</span>
            <span className="admin-stat-label">{card.label}</span>
            <strong>{card.value.toLocaleString('en-PK')}</strong>
            <small>{card.note}</small>
          </article>
        ))}
      </div>
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><span className="eyebrow">LATEST ACTIVITY</span><h2>Recent orders</h2></div>
          <Link to="/admin/orders" className="admin-text-link">View all <Icon name="arrow" size={16} /></Link>
        </div>
        {orders.length ? <OrderTable orders={orders} compact /> : <p className="admin-empty">No orders have been placed yet.</p>}
      </section>
      <div className="admin-quick-links">
        <Link to="/admin/products"><span>CATALOG</span><strong>Manage products</strong><small>Update pricing and stock</small><Icon name="arrow" size={17} /></Link>
        <Link to="/admin/categories"><span>COLLECTIONS</span><strong>Manage categories</strong><small>Organize your storefront</small><Icon name="arrow" size={17} /></Link>
        <Link to="/admin/orders"><span>FULFILMENT</span><strong>Review orders</strong><small>Track and update status</small><Icon name="arrow" size={17} /></Link>
      </div>
    </div>
  )
}

const emptyProduct = {
  name: '',
  category: '',
  price: '',
  compareAtPrice: '',
  stock: '0',
  description: '',
  brand: '',
  sku: '',
  imageUrl: '',
}

function ProductsSection({ token }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyProduct)
  const [editingId, setEditingId] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function loadData() {
    setError('')
    const [productData, categoryData] = await Promise.all([
      apiRequest('/products?includeInactive=true', { token }),
      apiRequest('/categories?includeInactive=true', { token }),
    ])
    setProducts(productData.products || [])
    setCategories(categoryData.categories || [])
  }

  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/products?includeInactive=true', { token }),
      apiRequest('/categories?includeInactive=true', { token }),
    ])
      .then(([productData, categoryData]) => {
        if (!active) return
        setProducts(productData.products || [])
        setCategories(categoryData.categories || [])
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  function startCreate() {
    setEditingId('')
    setForm({ ...emptyProduct, category: categories.find((category) => category.isActive)?._id || '' })
    setShowForm(true)
    setError('')
    setNotice('')
  }

  function startEdit(product) {
    setEditingId(product._id)
    setForm({
      name: product.name || '',
      category: product.category?._id || product.category || '',
      price: String(product.price ?? ''),
      compareAtPrice: String(product.compareAtPrice ?? ''),
      stock: String(product.stock ?? 0),
      description: product.description || '',
      brand: product.brand || '',
      sku: product.sku || '',
      imageUrl: product.images?.[0] || '',
    })
    setShowForm(true)
    setError('')
    setNotice('')
  }

  function updateForm(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function saveProduct(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      description: form.description.trim(),
      brand: form.brand.trim(),
      sku: form.sku.trim(),
      stock: Number(form.stock),
      images: form.imageUrl.trim() ? [form.imageUrl.trim()] : [],
    }
    if (form.compareAtPrice !== '') payload.compareAtPrice = Number(form.compareAtPrice)
    try {
      await apiRequest(editingId ? `/products/${editingId}` : '/products', {
        method: editingId ? 'PATCH' : 'POST',
        token,
        body: JSON.stringify(payload),
      })
      await loadData()
      setShowForm(false)
      setNotice(editingId ? 'Product updated.' : 'Product created.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function archiveProduct(product) {
    if (!window.confirm(`Archive “${product.name}”? It will no longer appear in the storefront.`)) return
    setError('')
    setNotice('')
    try {
      await apiRequest(`/products/${product._id}`, { method: 'DELETE', token })
      await loadData()
      setNotice('Product archived.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function restoreProduct(product) {
    setError('')
    setNotice('')
    try {
      await apiRequest(`/products/${product._id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ isActive: true }),
      })
      await loadData()
      setNotice('Product restored.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  if (loading) return <div className="admin-state">Loading products…</div>

  return (
    <div className="admin-content-stack">
      <div className="admin-toolbar">
        <p>{products.length} catalog {products.length === 1 ? 'item' : 'items'}</p>
        <button type="button" className="admin-primary-button" onClick={startCreate}><Icon name="plus" size={17} /> Add product</button>
      </div>
      {error && <p className="api-notice" role="alert">{error}</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      {showForm && (
        <form className="admin-panel admin-product-form" onSubmit={saveProduct}>
          <div className="admin-panel-heading">
            <div><span className="eyebrow">{editingId ? 'EDIT CATALOG ITEM' : 'NEW CATALOG ITEM'}</span><h2>{editingId ? 'Update product' : 'Add a product'}</h2></div>
            <button type="button" className="admin-quiet-button" onClick={() => setShowForm(false)}>Close</button>
          </div>
          <div className="admin-form-grid">
            <label>Product name<input name="name" value={form.name} onChange={updateForm} required maxLength="120" /></label>
            <label>Brand<input name="brand" value={form.brand} onChange={updateForm} required maxLength="80" /></label>
            <label>SKU<input name="sku" value={form.sku} onChange={updateForm} required /></label>
            <label>Category<select name="category" value={form.category} onChange={updateForm} required><option value="">Choose category</option>{categories.filter((category) => category.isActive || category._id === form.category).map((category) => <option value={category._id} key={category._id}>{category.name}</option>)}</select></label>
            <label>Price (PKR)<input name="price" type="number" min="0" step="1" value={form.price} onChange={updateForm} required /></label>
            <label>Compare-at price<input name="compareAtPrice" type="number" min="0" step="1" value={form.compareAtPrice} onChange={updateForm} /></label>
            <label>Stock quantity<input name="stock" type="number" min="0" step="1" value={form.stock} onChange={updateForm} required /></label>
            <label>Image URL<input name="imageUrl" type="url" value={form.imageUrl} onChange={updateForm} /></label>
            <label className="admin-form-wide">Description<textarea name="description" rows="4" value={form.description} onChange={updateForm} required maxLength="2000" /></label>
          </div>
          {error && <p className="api-notice" role="alert">{error}</p>}
          <div className="admin-form-actions">
            <button type="button" className="admin-quiet-button" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="admin-primary-button" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Create product'}</button>
          </div>
        </form>
      )}
      <section className="admin-panel">
        {products.length ? (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td><strong>{product.name}</strong><small>{product.sku} · {product.brand}</small></td>
                    <td>{product.category?.name || 'Uncategorized'}</td>
                    <td>{formatPrice(product.price)}</td>
                    <td>{product.stock}</td>
                    <td><span className={`admin-status ${product.isActive ? 'is-active' : 'is-inactive'}`}>{product.isActive ? 'Active' : 'Archived'}</span></td>
                    <td><div className="admin-row-actions"><button type="button" onClick={() => startEdit(product)}>Edit</button>{product.isActive ? <button type="button" className="is-danger" onClick={() => archiveProduct(product)}>Archive</button> : <button type="button" onClick={() => restoreProduct(product)}>Restore</button>}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="admin-empty">No products found. Add your first product to get started.</p>}
      </section>
    </div>
  )
}

function CategoriesSection({ token }) {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState('')
  const [editingName, setEditingName] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function loadCategories() {
    const data = await apiRequest('/categories?includeInactive=true', { token })
    setCategories(data.categories || [])
  }

  useEffect(() => {
    let active = true
    apiRequest('/categories?includeInactive=true', { token })
      .then((data) => { if (active) setCategories(data.categories || []) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  async function createCategory(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      await apiRequest('/categories', { method: 'POST', token, body: JSON.stringify({ name }) })
      setName('')
      await loadCategories()
      setNotice('Category created.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function toggleCategory(category) {
    setError('')
    setNotice('')
    try {
      await apiRequest(`/categories/${category._id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ isActive: !category.isActive }),
      })
      await loadCategories()
      setNotice(category.isActive ? 'Category archived.' : 'Category restored.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function renameCategory(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    try {
      await apiRequest(`/categories/${editingId}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ name: editingName.trim() }),
      })
      setEditingId('')
      setEditingName('')
      await loadCategories()
      setNotice('Category renamed.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  if (loading) return <div className="admin-state">Loading categories…</div>

  return (
    <div className="admin-content-stack">
      <form className="admin-panel admin-inline-form" onSubmit={createCategory}>
        <div><span className="eyebrow">GROW YOUR COLLECTIONS</span><h2>Add a category</h2></div>
        <label className="admin-inline-input"><span className="sr-only">Category name</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Portable speakers" required minLength="2" maxLength="60" /></label>
        <button type="submit" className="admin-primary-button" disabled={saving}><Icon name="plus" size={17} /> {saving ? 'Adding…' : 'Add category'}</button>
      </form>
      {error && <p className="api-notice" role="alert">{error}</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      <section className="admin-category-grid">
        {categories.map((category) => (
          <article className="admin-category-card" key={category._id}>
            <span className="admin-category-index">{String(category.name?.slice(0, 1) || 'N').toUpperCase()}</span>
            <span className={`admin-status ${category.isActive ? 'is-active' : 'is-inactive'}`}>{category.isActive ? 'Active' : 'Archived'}</span>
            {editingId === category._id ? (
              <form className="admin-category-edit" onSubmit={renameCategory}>
                <label><span className="sr-only">Category name</span><input value={editingName} onChange={(event) => setEditingName(event.target.value)} required minLength="2" maxLength="60" /></label>
                <button type="submit" className="admin-row-button">Save</button>
                <button type="button" className="admin-row-button" onClick={() => setEditingId('')}>Cancel</button>
              </form>
            ) : <h2>{category.name}</h2>}
            <p>{category.productCount || 0} active {category.productCount === 1 ? 'product' : 'products'}</p>
            <div className="admin-category-actions">
              {editingId !== category._id && <button type="button" className="admin-row-button" onClick={() => { setEditingId(category._id); setEditingName(category.name) }}>Rename</button>}
              <button type="button" className={category.isActive ? 'admin-row-button is-danger' : 'admin-row-button'} onClick={() => toggleCategory(category)}>{category.isActive ? 'Archive category' : 'Restore category'}</button>
            </div>
          </article>
        ))}
      </section>
      {!categories.length && <p className="admin-empty">No categories found.</p>}
    </div>
  )
}

function OrdersSection({ token }) {
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [updatingId, setUpdatingId] = useState('')

  useEffect(() => {
    let active = true
    const query = filter ? `?status=${encodeURIComponent(filter)}` : ''
    apiRequest(`/orders${query}`, { token })
      .then((data) => { if (active) setOrders(data.orders || []) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token, filter])

  async function updateStatus(order, status) {
    setUpdatingId(order._id)
    setError('')
    setNotice('')
    try {
      const data = await apiRequest(`/orders/${order._id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      })
      setOrders((current) => filter && status !== filter
        ? current.filter((item) => item._id !== order._id)
        : current.map((item) => item._id === order._id ? data.order : item))
      setNotice(`Order ${order.orderNumber} updated to ${status}.`)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setUpdatingId('')
    }
  }

  return (
    <div className="admin-content-stack">
      <div className="admin-toolbar">
        <p>{orders.length} {filter || 'total'} {orders.length === 1 ? 'order' : 'orders'}</p>
        <label className="admin-filter"><span>Filter status</span><select value={filter} onChange={(event) => { setLoading(true); setError(''); setFilter(event.target.value) }}><option value="">All statuses</option>{orderStatuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
      </div>
      {error && <p className="api-notice" role="alert">{error}</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      <section className="admin-panel">
        {loading ? <p className="admin-state">Loading orders…</p> : orders.length ? <OrderTable orders={orders} onStatusChange={updateStatus} updatingId={updatingId} /> : <p className="admin-empty">No orders match this filter.</p>}
      </section>
    </div>
  )
}

function OrderTable({ orders, compact = false, onStatusChange, updatingId = '' }) {
  const [expandedOrderId, setExpandedOrderId] = useState('')

  return (
    <div className="admin-table-scroll">
      <table className="admin-table">
        <thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Total</th><th>Status</th>{!compact && <th>Update status</th>}</tr></thead>
        <tbody>
          {orders.map((order) => (
            <Fragment key={order._id}>
              <tr>
                <td>
                  <strong>{order.orderNumber}</strong>
                  {order.items?.[0] && (
                    <div className="admin-order-preview">
                      <AdminOrderImage item={order.items[0]} />
                      <span>{order.items[0].name}{order.items.length > 1 ? ` + ${order.items.length - 1} more` : ''}</span>
                    </div>
                  )}
                  {!compact && <button
                    type="button"
                    className="admin-order-details-toggle"
                    aria-expanded={expandedOrderId === order._id}
                    aria-controls={`order-details-${order._id}`}
                    onClick={() => setExpandedOrderId((current) => current === order._id ? '' : order._id)}
                  >{expandedOrderId === order._id ? 'Hide details' : 'View full details'}</button>}
                </td>
                <td>{order.user?.fullName || order.shippingAddress?.fullName || 'Customer'}<small>{order.user?.email || order.shippingAddress?.phoneNumber || ''}</small></td>
                <td>{new Date(order.createdAt).toLocaleDateString('en-PK', { dateStyle: 'medium' })}</td>
                <td>{formatPrice(order.total)}</td>
                <td><span className={`admin-status is-${order.status}`}>{order.status}</span></td>
                {!compact && <td><select aria-label={`Update status for ${order.orderNumber}`} value={order.status} disabled={updatingId === order._id} onChange={(event) => onStatusChange(order, event.target.value)}>{orderStatuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></td>}
              </tr>
              {!compact && expandedOrderId === order._id && (
                <tr className="admin-order-details-row" id={`order-details-${order._id}`}>
                  <td colSpan="6"><OrderDetails order={order} /></td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function AdminOrderImage({ item }) {
  return (
    <span className="admin-order-thumb">
      <StoreImage
        src={item.image}
        alt={item.name}
        fallback={item.name?.slice(0, 1) || 'N'}
        fallbackClassName="admin-order-image-fallback"
      />
    </span>
  )
}

function OrderDetails({ order }) {
  const shipping = order.shippingAddress || {}
  const customerName = shipping.fullName || order.user?.fullName || 'Customer'

  return (
    <div className="admin-order-details">
      <div className="admin-order-detail-grid">
        <section className="admin-order-detail-card">
          <span className="admin-order-detail-label">ORDER DETAILS</span>
          <h3>{order.orderNumber}</h3>
          <dl>
            <div><dt>Status</dt><dd>{order.status || 'pending'}</dd></div>
            <div><dt>Placed</dt><dd>{new Date(order.createdAt).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })}</dd></div>
            <div><dt>Last updated</dt><dd>{new Date(order.updatedAt || order.createdAt).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })}</dd></div>
            <div><dt>Payment</dt><dd>{String(order.paymentMethod || 'cod').toUpperCase()} · {order.paymentStatus || 'pending'}</dd></div>
          </dl>
        </section>
        <section className="admin-order-detail-card">
          <span className="admin-order-detail-label">CUSTOMER</span>
          <h3>{order.user?.fullName || customerName}</h3>
          <dl>
            <div><dt>Email</dt><dd>{order.user?.email || 'Not available'}</dd></div>
            <div><dt>Phone</dt><dd>{shipping.phoneNumber || order.user?.phoneNumber || 'Not available'}</dd></div>
          </dl>
        </section>
        <section className="admin-order-detail-card">
          <span className="admin-order-detail-label">DELIVERY ADDRESS</span>
          <h3>{customerName}</h3>
          <dl>
            <div><dt>City</dt><dd>{shipping.city || 'Not provided'}</dd></div>
            <div><dt>Address</dt><dd>{shipping.address || 'Not provided'}</dd></div>
            <div><dt>Instructions</dt><dd>{shipping.deliveryInstructions || 'None'}</dd></div>
          </dl>
        </section>
      </div>
      <section className="admin-order-detail-card admin-order-items-card">
        <div className="admin-order-items-heading">
          <div><span className="admin-order-detail-label">ORDER CONTENTS</span><h3>{order.items?.length || 0} {order.items?.length === 1 ? 'product' : 'products'}</h3></div>
        </div>
        <div className="admin-order-items-list">
          {order.items?.map((item) => (
            <article className="admin-order-item" key={`${order._id}-${item.sku}`}>
              <AdminOrderImage item={item} />
              <div className="admin-order-item-copy">
                <strong>{item.name}</strong>
                <small>SKU {item.sku} · {formatPrice(item.price)} each</small>
              </div>
              <span className="admin-order-item-quantity">Qty {item.quantity}</span>
              <strong className="admin-order-item-total">{formatPrice(item.price * item.quantity)}</strong>
            </article>
          ))}
        </div>
      </section>
      <section className="admin-order-totals" aria-label="Order totals">
        <div><span>Subtotal</span><strong>{formatPrice(order.subtotal)}</strong></div>
        <div><span>Delivery</span><strong>{formatPrice(order.deliveryFee)}</strong></div>
        <div className="admin-order-grand-total"><span>Order total</span><strong>{formatPrice(order.total)}</strong></div>
        <div><span>Payment</span><strong>{String(order.paymentMethod || 'cod').toUpperCase()} · {order.paymentStatus || 'pending'}</strong></div>
        {order.cancelledAt && <div><span>Cancelled</span><strong>{new Date(order.cancelledAt).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })}</strong></div>}
      </section>
    </div>
  )
}

function CustomersSection({ token, currentUserId }) {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function loadCustomers() {
    const data = await apiRequest('/admin/users?includeInactive=true', { token })
    setCustomers(data.users || [])
  }

  useEffect(() => {
    let active = true
    apiRequest('/admin/users?includeInactive=true', { token })
      .then((data) => { if (active) setCustomers(data.users || []) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  async function updateCustomer(customer, updates, message) {
    setError('')
    setNotice('')
    try {
      await apiRequest(`/admin/users/${customer._id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify(updates),
      })
      await loadCustomers()
      setNotice(message)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  if (loading) return <div className="admin-state">Loading customers…</div>

  return (
    <div className="admin-content-stack">
      {error && <p className="api-notice" role="alert">{error}</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      <section className="admin-panel">
        {customers.length ? (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead><tr><th>Customer</th><th>Contact</th><th>City</th><th>Account</th><th>Access</th></tr></thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer._id}>
                    <td><strong>{customer.fullName}</strong><small>Joined {new Date(customer.createdAt).toLocaleDateString('en-PK', { dateStyle: 'medium' })}</small></td>
                    <td>{customer.email}<small>{customer.phoneNumber}</small></td>
                    <td>{customer.city}</td>
                    <td><span className={`admin-status ${customer.isActive === false ? 'is-inactive' : 'is-active'}`}>{customer.isActive === false ? 'Archived' : 'Active'}</span></td>
                    <td>
                      {customer._id === currentUserId ? <span className="admin-current-user">You</span> : (
                        <div className="admin-row-actions">
                          <button type="button" onClick={() => {
                            const role = customer.role === 'admin' ? 'user' : 'admin'
                            if (window.confirm(`Change ${customer.fullName}'s role to ${role}?`)) {
                              updateCustomer(customer, { role }, 'Customer role updated.')
                            }
                          }}>{customer.role === 'admin' ? 'Remove admin' : 'Make admin'}</button>
                          {customer.isActive === false
                            ? <button type="button" onClick={() => updateCustomer(customer, { isActive: true }, 'Account restored.')}>Restore</button>
                            : <button type="button" className="is-danger" onClick={() => {
                              if (window.confirm(`Archive ${customer.fullName}'s account?`)) {
                                updateCustomer(customer, { isActive: false }, 'Account archived.')
                              }
                            }}>Archive</button>}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="admin-empty">No customer accounts found.</p>}
      </section>
    </div>
  )
}

export default AdminPage
