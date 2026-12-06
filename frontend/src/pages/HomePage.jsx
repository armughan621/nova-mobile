import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCategories, getProducts } from '../api/client.js'
import BenefitStrip from '../components/BenefitStrip.jsx'
import CommitmentSection from '../components/CommitmentSection.jsx'
import FAQSection from '../components/FAQSection.jsx'
import Icon from '../components/Icon.jsx'
import ProductCard from '../components/ProductCard.jsx'
import SectionTitle from '../components/SectionTitle.jsx'

const categoryDescriptions = {
  'chargers-adapters': 'Compact GaN chargers and fast power for every device.',
  'headphones-earbuds': 'Find your focus with sound that goes wherever you do.',
  'charging-cables': 'Dependable connections, built to handle every day.',
  'power-banks': 'A little extra power, wherever the day takes you.',
  'phone-cases': 'Everyday protection with a considered finish.',
}

const categoryImages = [
  'photo-1583863788434-e58a36330cf0',
  'photo-1505740420928-5e560c06d30e',
  'photo-1609091839311-d5365f9ff1c5',
  'photo-1608156639585-b3a032ef9689',
  'photo-1603313011101-320f26a4f6f6',
]

const slides = [
  {
    eyebrow: 'THE DETAILS MATTER',
    title: 'Your Everyday Tech, Upgraded.',
    description: 'Discover thoughtfully selected mobile accessories that bring better sound, smarter charging, and more style to your everyday life.',
    image: 'photo-1616486338812-3dadae4b4ace',
    label: 'Desk setup',
  },
  {
    eyebrow: 'MADE FOR YOUR MOMENT',
    title: 'Make room for better sound.',
    description: 'Find the headphones and everyday audio essentials that make every commute feel a little more yours.',
    image: 'photo-1505740420928-5e560c06d30e',
    label: 'Acoustic precision',
  },
  {
    eyebrow: 'POWER THROUGH THE DAY',
    title: 'A little more power, anywhere.',
    description: 'Thoughtful charging essentials for the journeys, busy days, and little moments in between.',
    image: 'photo-1609091839311-d5365f9ff1c5',
    label: 'Pocket power',
  },
]

function photoUrl(id, width = 900) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`
}

function HomePage() {
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [activeSlide, setActiveSlide] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([getCategories(), getProducts()])
      .then(([categoryData, productData]) => {
        if (!active) return
        setCategories(categoryData.categories || [])
        setProducts(productData.products || [])
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const slide = slides[activeSlide]
  const nextSlide = () => setActiveSlide((current) => (current + 1) % slides.length)
  const previousSlide = () => setActiveSlide((current) => (current + slides.length - 1) % slides.length)

  return (
    <>
      <div className="store-container home-page">
        <section className="hero-panel" aria-label="Featured collection">
          <div className="hero-copy">
            <span className="hero-eyebrow"><span className="sparkle">✳</span>{slide.eyebrow}</span>
            <h1>{slide.title}</h1>
            <p>{slide.description}</p>
            <div className="hero-actions">
              <Link to="/shop" className="button button-light">Shop collection <Icon name="arrow" size={17} /></Link>
              <a href="#categories" className="button button-outline-light">Explore categories</a>
            </div>
            <div className="hero-caption">
              <span className="hero-caption-dot" />
              Quality picks. Everyday essentials. Better experiences.
            </div>
          </div>
          <div className="hero-visual">
            <img key={slide.image} src={photoUrl(slide.image, 1300)} alt={slide.label} />
            <span className="hero-image-label">{slide.label}</span>
            <div className="hero-controls">
              <button type="button" aria-label="Previous slide" onClick={previousSlide}><Icon name="chevronLeft" /></button>
              <button type="button" aria-label="Next slide" onClick={nextSlide}><Icon name="chevronRight" /></button>
            </div>
            <div className="hero-dots" aria-label="Choose a featured slide">
              {slides.map((item, index) => (
                <button
                  type="button"
                  key={item.eyebrow}
                  className={index === activeSlide ? 'is-active' : ''}
                  aria-label={`Go to slide ${index + 1}: ${item.label}`}
                  onClick={() => setActiveSlide(index)}
                />
              ))}
            </div>
          </div>
        </section>

        <BenefitStrip />

        <section className="content-section" id="categories">
          <SectionTitle
            eyebrow="A PLACE FOR EVERY ESSENTIAL"
            title="Shop by category"
            description="Thoughtfully organized collections for every moment of your tech lifestyle."
            link="/shop"
            linkLabel="View all categories"
          />
          {categories.length ? (
            <div className="category-grid">
              {categories.map((category, index) => (
                <Link
                  className="category-card"
                  to={`/category/${category.slug}`}
                  key={category._id || category.slug}
                >
                  <img
                    src={photoUrl(categoryImages[index % categoryImages.length], 700)}
                    alt=""
                    loading="lazy"
                  />
                  <span className="category-shade" />
                  <span className="category-copy">
                    <strong>{category.name}</strong>
                    <small>{categoryDescriptions[category.slug] || 'Everyday essentials, picked with care.'}</small>
                    <span className="category-explore">EXPLORE <Icon name="arrow" size={15} /></span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="inline-empty">
              {loading ? 'Loading categories...' : error ? 'Categories will appear when the store API is available.' : 'New categories are coming soon.'}
            </div>
          )}
        </section>

        <section className="content-section featured-section">
          <SectionTitle
            eyebrow="HANDPICKED"
            title="Featured essentials"
            description="Everyday favorites, selected for your setup."
            link="/shop"
            linkLabel="View all products"
          />
          {error && <p className="api-notice" role="status">Store catalog is unavailable: {error}</p>}
          {loading ? (
            <div className="loading-grid">{[1, 2, 3, 4].map((item) => <div className="product-skeleton" key={item} />)}</div>
          ) : products.length ? (
            <div className="product-grid">
              {products.slice(0, 8).map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          ) : (
            <div className="catalog-empty">
              <span className="catalog-empty-mark"><Icon name="box" size={24} /></span>
              <div>
                <strong>The next good thing is on its way.</strong>
                <p>Our featured products will show up here as soon as they're in the store.</p>
              </div>
              <Link className="text-link" to="/shop">Browse the store <Icon name="arrow" size={16} /></Link>
            </div>
          )}
        </section>

        <section className="editorial-banner">
          <div className="editorial-copy">
            <span className="eyebrow">THOUGHTFUL EVERYDAY ESSENTIALS</span>
            <h2>Small Upgrade.<br />Big Difference.</h2>
            <p>Find practical accessories that make every day a little easier—from fast-charging adapters to tangle-free cables and carefully selected audio.</p>
            <Link to="/shop" className="button button-light">Discover your next favorite <Icon name="arrow" size={17} /></Link>
          </div>
          <img src={photoUrl('photo-1498050108023-c5249f4df085', 1200)} alt="A curated charging setup on a minimal wooden desktop" loading="lazy" />
        </section>

        <section className="content-section fresh-section">
          <SectionTitle
            eyebrow="LATEST ADDITIONS"
            title="Fresh finds"
            description="The newest additions to your everyday setup."
            link="/shop?filter=new"
            linkLabel="Explore all new"
          />
          {!loading && products.length > 8 && (
            <div className="product-grid">
              {products.slice(0, 8).map((product) => <ProductCard key={product._id} product={product} compact />)}
            </div>
          )}
          {!loading && products.length <= 8 && (
            <div className="fresh-note">
              <span>01</span>
              <p>Good design is the little detail you notice every day.</p>
              <Link to="/shop">Take a look around <Icon name="arrow" size={16} /></Link>
            </div>
          )}
        </section>

        {!loading && products.length > 4 && (
          <section className="content-section favorites-section">
            <SectionTitle
              eyebrow="PROVEN RELIABILITY"
              title="Customer favorites"
              description="The accessories people keep coming back for."
              link="/shop?filter=bestseller"
              linkLabel="Shop best sellers"
            />
            <div className="product-grid">
              {[...products].sort((a, b) => b.rating - a.rating).slice(0, 8).map((product) => (
                <ProductCard key={product._id} product={product} compact />
              ))}
            </div>
          </section>
        )}

        <CommitmentSection />
        <FAQSection />

        <section className="dispatch-section">
          <div className="dispatch-copy">
            <span className="eyebrow">THE WEEKLY DISPATCH</span>
            <h2>Everyday tech,<br />delivered.</h2>
            <p>Thoughtful updates on new accessories, practical product guides, and the details that make everyday tech work better.</p>
          </div>
          <div className="dispatch-action">
            <span className="dispatch-mark"><Icon name="support" size={25} /></span>
            <p>Want to hear about upcoming products or need a recommendation?</p>
            <a className="button button-light" href="mailto:support@novamobile.pk?subject=Nova%20Mobile%20product%20updates">
              Ask our team <Icon name="arrow" size={16} />
            </a>
            <small>No mailing list yet. Get in touch directly.</small>
          </div>
        </section>
      </div>
    </>
  )
}

export default HomePage
