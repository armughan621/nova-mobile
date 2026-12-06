import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'

function AnnouncementBar() {
  return (
    <div className="announcement">
      <Icon name="truck" size={15} />
      <span>Cash on delivery available across Pakistan</span>
      <span className="announcement-divider">·</span>
      <Link to="/shop">Shop now <Icon name="arrow" size={13} /></Link>
    </div>
  )
}

export default AnnouncementBar
