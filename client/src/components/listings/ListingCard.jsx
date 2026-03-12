import { Link } from 'react-router-dom';

const CONDITION_BADGE = { 'Like new': 'badge-new', 'Good': 'badge-good', 'Fair': 'badge-fair' };

const CATEGORY_EMOJI = {
  'Electronics': '📱', 'Clothing & Accessories': '👗', 'Furniture & Home': '🛋️',
  'Books & Media': '📚', 'Sports & Outdoors': '🚲', 'Toys & Games': '🧸',
  'Vehicles & Parts': '🚗', 'Garden & Tools': '🌿', 'Art & Collectibles': '🎨', 'Other': '📦',
};

export default function ListingCard({ listing }) {
  const { id, title, price, condition, location, images, category, status } = listing;
  const hasImage = images && images.length > 0;

  return (
    <Link to={`/listing/${id}`} className="card" style={{ display: 'block', transition: 'box-shadow 0.15s, transform 0.15s' }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = ''; }}
    >
      <div style={{ aspectRatio: '4/3', background: 'var(--sand)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
        {hasImage ? (
          <img src={images[0]} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <span style={{ fontSize: 36 }}>{CATEGORY_EMOJI[category] || '📦'}</span>
        )}
        {status === 'sold' && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(26,23,20,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, color: '#fff', letterSpacing: '0.1em' }}>SOLD</span>
          </div>
        )}
      </div>
      <div style={{ padding: '12px 14px' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 17, marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          R {price.toLocaleString()}
        </div>
        <div style={{ fontSize: 13, color: 'var(--mid)', marginBottom: 8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className={`badge ${CONDITION_BADGE[condition] || 'badge-good'}`}>{condition}</span>
          <span style={{ fontSize: 11, color: 'var(--muted)' }}>{location}</span>
        </div>
      </div>
    </Link>
  );
}
