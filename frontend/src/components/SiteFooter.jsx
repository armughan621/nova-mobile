import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'

function SiteFooter() {
  return (
    <footer className="site-footer" id="about">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="brand brand-footer" to="/"><span className="brand-dot" /> NOVA MOBILE</Link>
          <p>Thoughtful everyday tech, picked to make life a little easier.</p>
          <a className="footer-email" href="mailto:support@novamobile.pk">support@novamobile.pk</a>
        </div>
        <div className="footer-column">
          <h3>Shop</h3>
          <Link to="/shop">All products</Link>
          <Link to="/shop?filter=new">New arrivals</Link>
          <Link to="/shop?filter=bestseller">Best sellers</Link>
          <Link to="/#categories">Categories</Link>
        </div>
        <div className="footer-column">
          <h3>Customer care</h3>
          <Link to="/orders">Track your order</Link>
          <Link to="/about">About our brand</Link>
          <a href="mailto:support@novamobile.pk">Contact support</a>
          <a href="/#faqs">Frequently asked questions</a>
        </div>
        <div className="footer-note">
          <span className="eyebrow">Good tech. No guesswork.</span>
          <p>Reliable essentials, honest service, and cash on delivery across Pakistan.</p>
          <Link className="footer-cta" to="/shop">Find your next essential <Icon name="arrow" size={16} /></Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Nova Mobile. All rights reserved.</span>
        <span>Designed for everyday, everywhere.</span>
      </div>
    </footer>
  )
}

export default SiteFooter
