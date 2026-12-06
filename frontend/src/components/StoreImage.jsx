import { useState } from 'react'

function StoreImage({ src, alt = '', fallback = '', className = '', fallbackClassName = 'image-fallback' }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return <span className={fallbackClassName} aria-label={alt}>{fallback}</span>
  }

  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />
}

export default StoreImage
