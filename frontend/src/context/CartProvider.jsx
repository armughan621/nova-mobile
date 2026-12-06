import { useCallback, useEffect, useMemo, useState } from 'react'
import { addCartItem, getCart, removeCartItem, updateCartItem } from '../api/client.js'
import { useAuth } from './useAuth.js'
import { CartContext } from './CartContext.js'

const EMPTY_ITEMS = []

export function CartProvider({ children }) {
  const { token } = useAuth()
  const [cartState, setCartState] = useState({ token: null, items: [], loading: false, error: '' })
  const visibleState = cartState.token === token ? cartState : null
  const items = visibleState ? visibleState.items : EMPTY_ITEMS
  const loading = Boolean(token && !visibleState)
  const error = visibleState?.error || ''

  const refreshCart = useCallback(async () => {
    if (!token) return false
    try {
      const data = await getCart(token)
      setCartState({ token, items: data.cart?.items || [], loading: false, error: '' })
      return true
    } catch (requestError) {
      setCartState({ token, items: [], loading: false, error: requestError.message })
      return false
    }
  }, [token])

  useEffect(() => {
    if (!token) return
    let active = true
    getCart(token)
      .then((data) => {
        if (active) setCartState({ token, items: data.cart?.items || [], loading: false, error: '' })
      })
      .catch((requestError) => {
        if (active) setCartState({ token, items: [], loading: false, error: requestError.message })
      })
    return () => { active = false }
  }, [token])

  const addItem = useCallback(async (productId, quantity = 1) => {
    if (!token) throw new Error('Sign in to add items to your bag.')
    setCartState((current) => ({ ...current, error: '' }))
    try {
      const data = await addCartItem(token, productId, quantity)
      setCartState({ token, items: data.cart?.items || [], loading: false, error: '' })
    } catch (requestError) {
      setCartState((current) => ({ ...current, token, error: requestError.message }))
      throw requestError
    }
  }, [token])

  const changeQuantity = useCallback(async (productId, quantity) => {
    if (!token) throw new Error('Sign in to update your bag.')
    setCartState((current) => ({ ...current, error: '' }))
    try {
      const data = await updateCartItem(token, productId, quantity)
      setCartState({ token, items: data.cart?.items || [], loading: false, error: '' })
    } catch (requestError) {
      setCartState((current) => ({ ...current, token, error: requestError.message }))
      throw requestError
    }
  }, [token])

  const removeItem = useCallback(async (productId) => {
    if (!token) throw new Error('Sign in to update your bag.')
    setCartState((current) => ({ ...current, error: '' }))
    try {
      const data = await removeCartItem(token, productId)
      setCartState({ token, items: data.cart?.items || [], loading: false, error: '' })
    } catch (requestError) {
      setCartState((current) => ({ ...current, token, error: requestError.message }))
      throw requestError
    }
  }, [token])

  const count = items.reduce((total, item) => total + item.quantity, 0)
  const subtotal = items.reduce(
    (total, item) => total + (item.product?.price || 0) * item.quantity,
    0,
  )
  const value = useMemo(
    () => ({ items, count, subtotal, loading, error, addItem, changeQuantity, removeItem, refreshCart }),
    [items, count, subtotal, loading, error, addItem, changeQuantity, removeItem, refreshCart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
