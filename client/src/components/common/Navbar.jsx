import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <nav style={{ background: '#fff', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 100 }}>
      <div className="page-container" style={{ display: 'flex', alignItems: 'center', height: 60, gap: 12 }}>
        <Link to="/" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, letterSpacing: '-0.03em', color: 'var(--dark)', flexShrink: 0 }}>
          Relist
        </Link>
        <div style={{ flex: 1, maxWidth: 400, position: 'relative' }}>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search listings..."
            style={{ paddingLeft: 36, height: 38 }}
            onKeyDown={e => { if (e.key === 'Enter' && search.trim()) navigate(`/browse?search=${encodeURIComponent(search.trim())}`); }}
          />
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', fontSize: 16, pointerEvents: 'none' }}>⌕</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
          {user ? (
            <>
              <Link to="/sell" className="btn btn-sm btn-accent">+ Sell</Link>
              <div style={{ position: 'relative' }}>
                <button onClick={() => setMenuOpen(o => !o)} className="avatar" style={{ border: '1.5px solid var(--border)', cursor: 'pointer', background: 'var(--sand)' }}>{initials}</button>
                {menuOpen && (
                  <>
                    <div onClick={() => setMenuOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 199 }} />
                    <div style={{ position: 'absolute', right: 0, top: 44, background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', width: 180, zIndex: 200, overflow: 'hidden' }}>
                      {[{ label: 'Dashboard', to: '/dashboard' }, { label: 'My listings', to: '/dashboard/listings' }, { label: 'My offers', to: '/dashboard/offers' }].map(item => (
                        <Link key={item.to} to={item.to} onClick={() => setMenuOpen(false)} style={{ display: 'block', padding: '10px 16px', fontSize: 14, borderBottom: '1px solid var(--border)', color: 'var(--dark)' }}>{item.label}</Link>
                      ))}
                      <button onClick={() => { logout(); setMenuOpen(false); navigate('/'); }} style={{ display: 'block', width: '100%', padding: '10px 16px', fontSize: 14, color: 'var(--accent)', textAlign: 'left', border: 'none', background: 'none', cursor: 'pointer' }}>Sign out</button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-sm">Sign in</Link>
              <Link to="/register" className="btn btn-sm btn-primary">Join</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
