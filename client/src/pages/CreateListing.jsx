import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createListing } from '../api/listings';
import { useToast } from '../context/ToastContext';

const CATEGORIES = ['Electronics','Clothing & Accessories','Furniture & Home','Books & Media','Sports & Outdoors','Toys & Games','Vehicles & Parts','Garden & Tools','Art & Collectibles','Other'];
const CONDITIONS = ['Like new','Good','Fair'];

export default function CreateListing() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', price: '', category: '', condition: '', location: '' });
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleFiles = e => {
    const selected = Array.from(e.target.files).slice(0, 8);
    setFiles(selected);
    setPreviews(selected.map(f => URL.createObjectURL(f)));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      files.forEach(f => fd.append('images', f));
      const { data } = await createListing(fd);
      toast('Listing published!', 'success');
      navigate(`/listing/${data.id}`);
    } catch (e) {
      toast(e.response?.data?.error || 'Failed to create listing', 'error');
    } finally { setSubmitting(false); }
  };

  const steps = ['Photos', 'Details', 'Pricing'];

  return (
    <div className="page-container" style={{ padding: '40px 20px', maxWidth: 600 }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 26, marginBottom: 8 }}>Create listing</h1>

      {/* Stepper */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 32, borderBottom: '1px solid var(--border)' }}>
        {steps.map((s, i) => (
          <div key={s} onClick={() => i + 1 < step && setStep(i + 1)} style={{ flex: 1, textAlign: 'center', paddingBottom: 10, borderBottom: i + 1 === step ? '2px solid var(--dark)' : '2px solid transparent', fontSize: 13, fontWeight: i + 1 === step ? 500 : 400, color: i + 1 === step ? 'var(--dark)' : 'var(--muted)', cursor: i + 1 < step ? 'pointer' : 'default', marginBottom: -1 }}>
            <span style={{ display: 'inline-block', width: 20, height: 20, borderRadius: '50%', background: i + 1 <= step ? 'var(--dark)' : 'var(--border)', color: i + 1 <= step ? '#fff' : 'var(--muted)', fontSize: 11, lineHeight: '20px', marginRight: 6 }}>{i + 1}</span>
            {s}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div>
          <div style={{ border: '2px dashed var(--border)', borderRadius: 'var(--radius-lg)', padding: 40, textAlign: 'center', marginBottom: 20, cursor: 'pointer', background: 'var(--cream)' }}
            onClick={() => document.getElementById('file-input').click()}>
            <p style={{ fontSize: 28, marginBottom: 8 }}>📷</p>
            <p style={{ fontWeight: 500, marginBottom: 4 }}>Add photos</p>
            <p style={{ fontSize: 13, color: 'var(--muted)' }}>Up to 8 photos. First is the cover image.</p>
            <input id="file-input" type="file" multiple accept="image/*" onChange={handleFiles} style={{ display: 'none' }} />
          </div>
          {previews.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 24 }}>
              {previews.map((p, i) => (
                <div key={i} style={{ aspectRatio: '1', borderRadius: 'var(--radius)', overflow: 'hidden', border: i === 0 ? '2px solid var(--dark)' : '1px solid var(--border)' }}>
                  <img src={p} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          )}
          <button className="btn btn-primary btn-full" onClick={() => setStep(2)}>Continue</button>
        </div>
      )}

      {step === 2 && (
        <div>
          <div className="form-group">
            <div className="label">Title *</div>
            <input value={form.title} onChange={e => update('title', e.target.value)} placeholder="What are you selling?" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <div className="label">Category *</div>
              <select value={form.category} onChange={e => update('category', e.target.value)}>
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <div className="label">Condition *</div>
              <select value={form.condition} onChange={e => update('condition', e.target.value)}>
                <option value="">Select condition</option>
                {CONDITIONS.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <div className="label">Location *</div>
            <input value={form.location} onChange={e => update('location', e.target.value)} placeholder="e.g. Gardens, Cape Town" />
          </div>
          <div className="form-group">
            <div className="label">Description</div>
            <textarea value={form.description} onChange={e => update('description', e.target.value)} rows={5} placeholder="Describe your item — condition, features, reason for selling..." />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={() => setStep(1)}>Back</button>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => setStep(3)} disabled={!form.title || !form.category || !form.condition || !form.location}>Continue</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <div className="form-group">
            <div className="label">Asking price (R) *</div>
            <input type="number" value={form.price} onChange={e => update('price', e.target.value)} placeholder="0" style={{ fontSize: 24, fontWeight: 600 }} />
            <div className="help-text">Buyers can make offers below this price.</div>
          </div>

          <div className="card" style={{ padding: 16, margin: '20px 0', background: 'var(--cream)' }}>
            <p style={{ fontSize: 13, fontWeight: 500, marginBottom: 10 }}>Summary</p>
            {[['Title', form.title], ['Category', form.category], ['Condition', form.condition], ['Location', form.location], ['Price', form.price ? `R ${parseInt(form.price).toLocaleString()}` : '-']].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--muted)' }}>{k}</span><span>{v || '-'}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={() => setStep(2)}>Back</button>
            <button className="btn btn-accent" style={{ flex: 1, fontSize: 16 }} onClick={handleSubmit} disabled={submitting || !form.price}>
              {submitting ? 'Publishing...' : 'Publish listing'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
