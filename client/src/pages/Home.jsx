import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getListings } from '../api/listings';
import ListingCard from '../components/listings/ListingCard';

const CATEGORIES = [
  { name: 'Electronics', emoji: '📱' }, { name: 'Clothing & Accessories', emoji: '👗' },
  { name: 'Furniture & Home', emoji: '🛋️' }, { name: 'Books & Media', emoji: '📚' },
  { name: 'Sports & Outdoors', emoji: '🚲' }, { name: 'Toys & Games', emoji: '🧸' },
  { name: 'Vehicles & Parts', emoji: '🚗' }, { name: 'Garden & Tools', emoji: '🌿' },
  { name: 'Art & Collectibles', emoji: '🎨' }, { name: 'Other', emoji: '📦' },
];

export default function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getListings({ limit: 8 }).then(r => setListings(r.data.listings)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <div style={{ background: 'var(--dark)', color: '#fff', padding: '64px 20px' }}>
        <div className="page-container">
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(32px, 5vw, 54px)', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: 16 }}>
            Buy & sell<br />second-hand goods
          </p>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 16, marginBottom: 28 }}>
            Give things a second life. Find great deals in your area.
          </p>
          <div style={{ display: 'flex', gap: 8, maxWidth: 520 }}>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="What are you looking for?"
              style={{ flex: 1, background: 'rgba(255,255,255,0.1)', border: '1.5px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: 'var(--radius)' }}
              onKeyDown={e => { if (e.key === 'Enter' && search.trim()) navigate(`/browse?search=${encodeURIComponent(search.trim())}`); }}
            />
            <button className="btn" style={{ background: 'var(--accent)', color: '#fff', border: 'none', padding: '10px 22px' }}
              onClick={() => search.trim() && navigate(`/browse?search=${encodeURIComponent(search.trim())}`)}>
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="page-container">
        {/* Categories */}
        <div style={{ padding: '40px 0 32px' }}>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, marginBottom: 16 }}>Browse by category</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
            {CATEGORIES.map(cat => (
              <Link key={cat.name} to={`/browse?category=${encodeURIComponent(cat.name)}`}
                className="card"
                style={{ padding: '14px 8px', textAlign: 'center', transition: 'box-shadow 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = ''}
              >
                <div style={{ fontSize: 22, marginBottom: 6 }}>{cat.emoji}</div>
                <div style={{ fontSize: 11, color: 'var(--mid)', lineHeight: 1.3 }}>{cat.name}</div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent listings */}
        <div style={{ paddingBottom: 60 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>Recent listings</p>
            <Link to="/browse" style={{ fontSize: 13, color: 'var(--mid)', textDecoration: 'underline' }}>See all</Link>
          </div>
          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : listings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)' }}>
              <p style={{ fontSize: 32, marginBottom: 8 }}>🏪</p>
              <p>No listings yet — be the first to sell!</p>
              <Link to="/sell" className="btn btn-primary" style={{ marginTop: 16 }}>Create a listing</Link>
            </div>
          ) : (
            <div className="listings-grid">
              {listings.map(l => <ListingCard key={l.id} listing={l} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
