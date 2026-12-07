const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '')

export async function apiRequest(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {})
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })
  let data
  try {
    data = await response.json()
  } catch {
    throw new Error(response.ok ? 'The server returned an invalid response.' : `Request failed (${response.status})`)
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`)
  }
  return data
}

export function getProducts(filters = {}) {
  const query = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value))
    }
  })
  const suffix = query.size ? `?${query.toString()}` : ''
  return apiRequest(`/products${suffix}`)
}

export function getCategories() {
  return apiRequest('/categories')
}

export function getCart(token) {
  return apiRequest('/cart', { token })
}

export function addCartItem(token, productId, quantity = 1) {
  return apiRequest('/cart/items', {
    method: 'POST',
    token,
    body: JSON.stringify({ productId, quantity }),
  })
}

export function updateCartItem(token, productId, quantity) {
  return apiRequest(`/cart/items/${productId}`, {
    method: 'PATCH',
    token,
    body: JSON.stringify({ quantity }),
  })
}

export function removeCartItem(token, productId) {
  return apiRequest(`/cart/items/${productId}`, { method: 'DELETE', token })
}

export function createOrder(token, shippingAddress) {
  return apiRequest('/orders', {
    method: 'POST',
    token,
    body: JSON.stringify(shippingAddress),
  })
}
