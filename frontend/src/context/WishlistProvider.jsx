import { useMemo, useState } from 'react'
import { WishlistContext } from './WishlistContext.js'

function readWishlist() {
  try {
    return JSON.parse(localStorage.getItem('nova_wishlist') || '[]')
  } catch {
    return []
  }
}

export function WishlistProvider({ children }) {
  const [productIds, setProductIds] = useState(readWishlist)

  function toggle(productId) {
    setProductIds((current) => {
      const updated = current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId]
      localStorage.setItem('nova_wishlist', JSON.stringify(updated))
      return updated
    })
  }

  const value = useMemo(() => ({ productIds, toggle }), [productIds])
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}
