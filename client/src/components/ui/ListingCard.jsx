import { Link } from 'react-router-dom'
import './ListingCard.css'

const CONDITION_ICONS = { 'Like new': '✦', 'Good': '◆', 'Fair': '◇' }

export default function ListingCard({ listing }) {
  const img = listing.images?.[0]
  const condClass = listing.condition?.toLowerCase().replace(' ', '-') || 'good'
  const badgeClass = `badge badge-${condClass === 'like-new' ? 'new' : condClass}`

  return (
    <Link to={`/listings/${listing.id}`} className="listing-card">
      <div className="listing-card-img">
        {img ? (
          <img src={img} alt={listing.title} loading="lazy" />
        ) : (
          <div className="listing-card-placeholder">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
              <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
          </div>
        )}
        <span className={badgeClass}>
          {CONDITION_ICONS[listing.condition]} {listing.condition}
        </span>
      </div>
      <div className="listing-card-body">
        <p className="listing-card-price">R {listing.price.toLocaleString()}</p>
        <p className="listing-card-title">{listing.title}</p>
        <p className="listing-card-meta">{listing.location}</p>
      </div>
    </Link>
  )
}
