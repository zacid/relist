import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMe } from '../api/users';
import { getMyOffers, getListingOffers, respondToOffer } from '../api/offers';
import { updateListing } from '../api/listings';
import { createCheckout } from '../api/payments';
import { useToast } from '../context/ToastContext';

const CONDITION_BADGE = { 'Like new': 'badge-new', 'Good': 'badge-good', 'Fair': 'badge-fair' };
const STATUS_BADGE = { active: 'badge-active', sold: 'badge-sold', reserved: 'badge-reserved' };

export default function Dashboard({ view = 'overview' }) {
  const { toast } = useToast();
  const [me, setMe] = useState(null);
  const [myOffers, setMyOffers] = useState([]);
  const [incomingOffers, setIncomingOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(view);

  useEffect(() => {
    Promise.all([getMe(), getMyOffers()])
      .then(async ([meRes, offersRes]) => {
        setMe(meRes.data);
        setMyOffers(offersRes.data);
        // Fetch incoming offers for each active listing
        const incoming = [];
        for (const listing of meRes.data.listings || []) {
          try {
            const { data } = await getListingOffers(listing.id);
            data.forEach(o => incoming.push({ ...o, listing }));
          } catch {}
        }
        setIncomingOffers(incoming.filter(o => o.status === 'pending'));
      })
      .finally(() => setLoading(false));
  }, []);

  const handleRespond = async (offerId, status) => {
    try {
      await respondToOffer(offerId, { status });
      setIncomingOffers(o => o.filter(x => x.id !== offerId));
      toast(status === 'accepted' ? 'Offer accepted!' : 'Offer declined', status === 'accepted' ? 'success' : 'default');
    } catch { toast('Failed to respond', 'error'); }
  };

  const handleMarkSold = async (listingId) => {
    try {
      await updateListing(listingId, { status: 'sold' });
      setMe(m => ({ ...m, listings: m.listings.map(l => l.id === listingId ? { ...l, status: 'sold' } : l) }));
      toast('Marked as sold', 'success');
    } catch { toast('Failed', 'error'); }
  };

  const handlePay = async (offer) => {
    try {
      const { data } = await createCheckout({ listingId: offer.listingId, offerId: offer.id });
      window.location.href = data.url;
    } catch { toast('Failed to start checkout', 'error'); }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const totalSold = me?.listings?.filter(l => l.status === 'sold').length || 0;
  const activeListings = me?.listings?.filter(l => l.status === 'active').length || 0;

  return (
    <div className="page-container" style={{ padding: '32px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <div className="avatar avatar-lg">{me?.name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}</div>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22 }}>{me?.name}</h1>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>{me?.email}</p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 28 }}>
        {[['Active listings', activeListings], ['Sold', totalSold], ['Pending offers', incomingOffers.length]].map(([label, val]) => (
          <div key={label} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px', textAlign: 'center' }}>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 26 }}>{val}</p>
            <p style={{ fontSize: 12, color: 'var(--muted)' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
        {[['overview', 'Overview'], ['listings', 'My listings'], ['offers', 'My offers']].map(([key, label]) => (
          <button key={key} onClick={() => setActiveTab(key)} style={{ padding: '10px 20px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 14, fontWeight: activeTab === key ? 500 : 400, borderBottom: activeTab === key ? '2px solid var(--dark)' : '2px solid transparent', color: activeTab === key ? 'var(--dark)' : 'var(--muted)', marginBottom: -1 }}>{label}</button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div>
          {incomingOffers.length > 0 && (
            <div style={{ marginBottom: 32 }}>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 16, marginBottom: 12 }}>Incoming offers</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {incomingOffers.map(offer => (
                  <div key={offer.id} className="card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 500, fontSize: 14 }}>{offer.listing?.title}</p>
                      <p style={{ fontSize: 13, color: 'var(--mid)' }}>
                        R {offer.amount.toLocaleString()} from {offer.buyer?.name}
                        {offer.message && <span style={{ color: 'var(--muted)', marginLeft: 8 }}>· "{offer.message}"</span>}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-sm" style={{ color: 'var(--green)', borderColor: 'var(--green)' }} onClick={() => handleRespond(offer.id, 'accepted')}>Accept</button>
                      <button className="btn btn-sm" style={{ color: 'var(--accent)', borderColor: 'var(--accent)' }} onClick={() => handleRespond(offer.id, 'declined')}>Decline</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'listings' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <p style={{ fontSize: 14, color: 'var(--muted)' }}>{me?.listings?.length || 0} listings</p>
            <Link to="/sell" className="btn btn-sm btn-accent">+ New listing</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(me?.listings || []).map(listing => (
              <div key={listing.id} className="card" style={{ padding: 16, display: 'flex', gap: 14, alignItems: 'center' }}>
                <div style={{ width: 56, height: 56, borderRadius: 'var(--radius)', background: 'var(--sand)', flexShrink: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
                  {listing.images?.[0] ? <img src={listing.images[0]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '📦'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link to={`/listing/${listing.id}`} style={{ fontWeight: 500, fontSize: 14 }}>{listing.title}</Link>
                  <p style={{ fontSize: 13, color: 'var(--mid)' }}>R {listing.price.toLocaleString()} · {listing._count?.offers || 0} offer{listing._count?.offers !== 1 ? 's' : ''}</p>
                </div>
                <span className={`badge ${STATUS_BADGE[listing.status] || 'badge-active'}`}>{listing.status}</span>
                {listing.status === 'active' && (
                  <button className="btn btn-sm" onClick={() => handleMarkSold(listing.id)}>Mark sold</button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'offers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {myOffers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>No offers yet.</div>
          ) : myOffers.map(offer => (
            <div key={offer.id} className="card" style={{ padding: 16, display: 'flex', gap: 14, alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <Link to={`/listing/${offer.listingId}`} style={{ fontWeight: 500, fontSize: 14 }}>{offer.listing?.title}</Link>
                <p style={{ fontSize: 13, color: 'var(--mid)' }}>Your offer: R {offer.amount.toLocaleString()} · Asking R {offer.listing?.price?.toLocaleString()}</p>
              </div>
              <span className={`badge ${offer.status === 'accepted' ? 'badge-active' : offer.status === 'declined' ? 'badge-sold' : 'badge-reserved'}`}>{offer.status}</span>
              {offer.status === 'accepted' && (
                <button className="btn btn-sm btn-primary" onClick={() => handlePay(offer)}>Pay now</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
