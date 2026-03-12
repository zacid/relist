import { Link } from 'react-router-dom';
export default function CheckoutSuccess() {
  return (
    <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 20 }}>
      <div>
        <p style={{ fontSize: 56, marginBottom: 16 }}>🎉</p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, marginBottom: 8 }}>Payment successful!</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 28 }}>The seller has been notified. Enjoy your new item!</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <Link to="/dashboard/offers" className="btn btn-primary">View my purchases</Link>
          <Link to="/browse" className="btn">Keep browsing</Link>
        </div>
      </div>
    </div>
  );
}
