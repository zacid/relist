import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getListing } from '../api/listings';
import { makeOffer } from '../api/offers';
import { createCheckout } from '../api/payments';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const CONDITION_BADGE = { 'Like new': 'badge-new', 'Good': 'badge-good', 'Fair': 'badge-fair' };

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [showOffer, setShowOffer] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [offerMsg, setOfferMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getListing(id).then(r => { setListing(r.data); setOfferAmount(Math.round(r.data.price * 0.9).toString()); }).finally(() => setLoading(false));
  }, [id]);

  const handleOffer = async () => {
    if (!user) return navigate('/login');
    setSubmitting(true);
    try {
      await makeOffer({ listingId: id, amount: parseInt(offerAmount), message: offerMsg });
      toast('Offer sent!', 'success');
      setShowOffer(false);
    } catch (e) {
      toast(e.response?.data?.error || 'Failed to send offer', 'error');
    } finally { setSubmitting(false); }
  };

  const handleBuyNow = async () => {
    if (!user) return navigate('/login');
    setSubmitting(true);
    try {
      const { data } = await createCheckout({ listingId: id });
      window.location.href = data.url;
    } catch (e) {
      toast(e.response?.data?.error || 'Failed to start checkout', 'error');
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;
  if (!listing) return <div className="page-container" style={{ padding: '60px 20px', textAlign: 'center' }}>Listing not found.</div>;

  const isMine = user?.id === listing.sellerId;
  const sellerInitials = listing.seller?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="page-container" style={{ padding: '32px 20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 40, alignItems: 'start' }}>
        {/* Left: Images */}
        <div>
          <div style={{ background: 'var(--sand)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', aspectRatio: '4/3', marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {listing.images?.length > 0 ? (
              <img src={listing.images[imgIdx]} alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : <span style={{ fontSize: 64 }}>📦</span>}
          </div>
          {listing.images?.length > 1 && (
            <div style={{ display: 'flex', gap: 8 }}>
              {listing.images.map((img, i) => (
                <button key={i} onClick={() => setImgIdx(i)} style={{ width: 60, height: 48, borderRadius: 'var(--radius)', overflow: 'hidden', border: i === imgIdx ? '2px solid var(--dark)' : '2px solid transparent', cursor: 'pointer', padding: 0 }}>
                  <img src={img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
          <div style={{ marginTop: 28 }}>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15, marginBottom: 10 }}>About this item</p>
            <p style={{ fontSize: 14, color: 'var(--mid)', lineHeight: 1.8 }}>{listing.description}</p>
          </div>
        </div>

        {/* Right: Info & actions */}
        <div style={{ position: 'sticky', top: 80 }}>
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            <span className={`badge ${CONDITION_BADGE[listing.condition] || 'badge-good'}`}>{listing.condition}</span>
            <span className="tag-cat">{listing.category}</span>
            {listing.status === 'sold' && <span className="badge badge-sold">Sold</span>}
            {listing.status === 'reserved' && <span className="badge badge-reserved">Reserved</span>}
          </div>

          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 24, lineHeight: 1.25, marginBottom: 6 }}>{listing.title}</h1>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 4 }}>R {listing.price.toLocaleString()}</p>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 20 }}>📍 {listing.location}</p>

          {!isMine && listing.status === 'active' && (
            <>
              {!showOffer ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button className="btn btn-primary btn-lg btn-full" onClick={handleBuyNow} disabled={submitting}>
                    Buy now — R {listing.price.toLocaleString()}
                  </button>
                  <button className="btn btn-lg btn-full" onClick={() => setShowOffer(true)}>Make an offer</button>
                </div>
              ) : (
                <div className="card" style={{ padding: 20 }}>
                  <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: 14 }}>Your offer</p>
                  <div className="form-group">
                    <div className="label">Amount (R)</div>
                    <input type="number" value={offerAmount} onChange={e => setOfferAmount(e.target.value)} />
                    {offerAmount && listing.price && (
                      <div className="help-text">{Math.round((1 - parseInt(offerAmount) / listing.price) * 100)}% below asking</div>
                    )}
                  </div>
                  <div className="form-group">
                    <div className="label">Message (optional)</div>
                    <textarea value={offerMsg} onChange={e => setOfferMsg(e.target.value)} rows={3} placeholder="Say hi to the seller..." />
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-primary btn-full" onClick={handleOffer} disabled={submitting || !offerAmount}>
                      {submitting ? 'Sending...' : 'Send offer'}
                    </button>
                    <button className="btn" onClick={() => setShowOffer(false)}>Cancel</button>
                  </div>
                </div>
              )}
            </>
          )}

          {isMine && (
            <div style={{ padding: '14px 16px', background: 'var(--sand)', borderRadius: 'var(--radius)', fontSize: 14, color: 'var(--mid)' }}>
              This is your listing · <Link to="/dashboard/listings" style={{ color: 'var(--dark)', textDecoration: 'underline' }}>Manage it</Link>
            </div>
          )}

          <div className="divider" style={{ margin: '20px 0' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="avatar avatar-lg" style={{ background: 'var(--sand)' }}>{sellerInitials}</div>
            <div>
              <p style={{ fontWeight: 500, fontSize: 14 }}>{listing.seller?.name}</p>
              <p style={{ fontSize: 12, color: 'var(--muted)' }}>
                Member since {new Date(listing.seller?.createdAt).getFullYear()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
