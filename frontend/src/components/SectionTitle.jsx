import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'

function SectionTitle({ eyebrow, title, description, link, linkLabel = 'View all' }) {
  return (
    <div className="section-title">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {link && (
        <Link className="text-link" to={link}>
          {linkLabel} <Icon name="arrow" size={16} />
        </Link>
      )}
    </div>
  )
}

export default SectionTitle
