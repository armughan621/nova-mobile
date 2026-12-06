import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <div className="store-container page-state">
      <div className="shop-empty">
        <span className="eyebrow">404 · LOST IN THE DETAILS</span>
        <h1>This page wandered off.</h1>
        <p>Let’s get you back to the good stuff.</p>
        <Link className="button button-dark" to="/">Back to Nova Mobile</Link>
      </div>
    </div>
  )
}

export default NotFoundPage
