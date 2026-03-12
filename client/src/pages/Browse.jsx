import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getListings } from '../api/listings';
import ListingCard from '../components/listings/ListingCard';

const CATEGORIES = ['Electronics','Clothing & Accessories','Furniture & Home','Books & Media','Sports & Outdoors','Toys & Games','Vehicles & Parts','Garden & Tools','Art & Collectibles','Other'];
const CONDITIONS = ['Like new','Good','Fair'];

export default function Browse() {
  const [params, setParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: params.get('search') || '',
    category: params.get('category') || '',
    condition: '',
    minPrice: '',
    maxPrice: '',
    location: '',
  });

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getListings({ ...filters, limit: 24 });
      setListings(data.listings);
      setTotal(data.total);
    } finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetch(); }, [fetch]);

  const update = (key, val) => setFilters(f => ({ ...f, [key]: val }));

  return (
    <div className="page-container" style={{ padding: '28px 20px' }}>
      <div style={{ display: 'flex', gap: 24 }}>
        {/* Sidebar filters */}
        <aside style={{ width: 220, flexShrink: 0 }}>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Filters</p>

          <div className="form-group">
            <div className="label">Search</div>
            <input value={filters.search} onChange={e => update('search', e.target.value)} placeholder="Keywords..." />
          </div>

          <div className="form-group">
            <div className="label">Category</div>
            <select value={filters.category} onChange={e => update('category', e.target.value)}>
              <option value="">All categories</option>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div className="form-group">
            <div className="label">Condition</div>
            <select value={filters.condition} onChange={e => update('condition', e.target.value)}>
              <option value="">Any condition</option>
              {CONDITIONS.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div className="form-group">
            <div className="label">Price range (R)</div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input value={filters.minPrice} onChange={e => update('minPrice', e.target.value)} placeholder="Min" style={{ width: '50%' }} />
              <input value={filters.maxPrice} onChange={e => update('maxPrice', e.target.value)} placeholder="Max" style={{ width: '50%' }} />
            </div>
          </div>

          <div className="form-group">
            <div className="label">Location</div>
            <input value={filters.location} onChange={e => update('location', e.target.value)} placeholder="e.g. Cape Town" />
          </div>

          <button className="btn btn-sm" onClick={() => setFilters({ search:'',category:'',condition:'',minPrice:'',maxPrice:'',location:'' })}>
            Clear filters
          </button>
        </aside>

        {/* Results */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <p style={{ fontSize: 14, color: 'var(--mid)' }}>
              {loading ? 'Loading...' : `${total} listing${total !== 1 ? 's' : ''} found`}
            </p>
          </div>
          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : listings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--muted)' }}>
              <p style={{ fontSize: 32, marginBottom: 8 }}>🔍</p>
              <p>No listings match your filters</p>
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
