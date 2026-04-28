import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import API from '../api/api';

export default function ReportLost() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    category: '', description: '', color: '',
    brand: '', location: '', lost_at: ''
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) { setImage(file); setPreview(URL.createObjectURL(file)); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) {
      toast.error('Please select an item category');
      return;
    }
    if (!form.lost_at) {
      toast.error('Please select when you lost the item');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(form).forEach(k => formData.append(k, form[k]));
      if (image) formData.append('image', image);
      await API.post('/items/lost', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Lost item reported! AI is now searching for matches.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to report item'));
    } finally { setLoading(false); }
  };

  const categories = ['Phone', 'Wallet', 'Keys', 'Bag', 'Laptop', 'ID Card', 'Earphones', 'Watch', 'Other'];

  return (
    <div style={s.page}>
      <div style={s.header}>
        <button style={s.backBtn} onClick={() => navigate('/dashboard')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
        </button>
        <div>
          <div style={s.headerTitle}>Report Lost Item</div>
          <div style={s.headerSub}>Fill in the details to help AI find your item</div>
        </div>
      </div>

      <div style={s.content}>
        <form onSubmit={handleSubmit} style={s.form}>

          {/* Image Upload */}
          <div style={s.section}>
            <div style={s.sectionLabel}>PHOTO</div>
            <div style={s.uploadBox} onClick={() => document.getElementById('lostImg').click()}>
              {preview ? (
                <img src={preview} alt="preview" style={s.preview} />
              ) : (
                <div style={s.uploadInner}>
                  <div style={s.uploadIconBox}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round">
                      <rect x="3" y="3" width="18" height="18" rx="2"/>
                      <circle cx="8.5" cy="8.5" r="1.5"/>
                      <polyline points="21 15 16 10 5 21"/>
                    </svg>
                  </div>
                  <div style={s.uploadText}>Click to upload photo</div>
                  <div style={s.uploadHint}>Helps AI find your item faster · Optional</div>
                </div>
              )}
            </div>
            <input id="lostImg" type="file" accept="image/*" onChange={handleImage} style={{display:'none'}} />
          </div>

          {/* Category */}
          <div style={s.section}>
            <div style={s.sectionLabel}>ITEM CATEGORY</div>
            <div style={s.categoryGrid}>
              {categories.map(c => (
                <button type="button" key={c}
                  style={form.category === c ? s.catActive : s.catInactive}
                  onClick={() => setForm({...form, category: c})}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Fields */}
          {[
            { key: 'description', label: 'DESCRIPTION', type: 'textarea', placeholder: 'Describe the item in as much detail as possible...' },
            { key: 'color', label: 'COLOR', type: 'text', placeholder: 'e.g. Black, Navy Blue, Silver' },
            { key: 'brand', label: 'BRAND / MODEL', type: 'text', placeholder: 'e.g. Samsung Galaxy S21, Nike Air Max' },
            { key: 'location', label: 'LAST SEEN LOCATION', type: 'text', placeholder: 'e.g. Library 2nd Floor, Block A Canteen' },
            { key: 'lost_at', label: 'DATE & TIME LOST', type: 'datetime-local', placeholder: '' },
          ].map(f => (
            <div key={f.key} style={s.section}>
              <div style={s.sectionLabel}>{f.label}</div>
              {f.type === 'textarea' ? (
                <textarea style={{...s.input, height: '90px', resize: 'vertical'}}
                  placeholder={f.placeholder} value={form[f.key]}
                  onChange={e => setForm({...form, [f.key]: e.target.value})}
                  required={f.key !== 'color' && f.key !== 'brand'} />
              ) : (
                <input type={f.type} style={s.input} placeholder={f.placeholder}
                  value={form[f.key]} onChange={e => setForm({...form, [f.key]: e.target.value})}
                  required={f.key !== 'color' && f.key !== 'brand'} />
              )}
            </div>
          ))}

          <button style={{...s.submitBtn, opacity: loading ? 0.7 : 1}} disabled={loading}>
            {loading ? 'SUBMITTING...' : 'SUBMIT LOST ITEM REPORT'}
          </button>
        </form>
      </div>
    </div>
  );
}

function getErrorMessage(err, fallback) {
  const detail = err.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail.map(item => item?.msg || String(item)).join(', ');
  }
  if (detail && typeof detail === 'object') {
    return detail.msg || JSON.stringify(detail);
  }
  return fallback;
}

const s = {
  page: { minHeight: '100vh', background: '#0d0d1a' },
  header: {
    background: '#080810', padding: '16px 24px',
    display: 'flex', alignItems: 'center', gap: '14px',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
    position: 'sticky', top: 0, zIndex: 100,
  },
  backBtn: {
    width: '34px', height: '34px', borderRadius: '9px',
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
    color: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: '16px', fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '1px' },
  content: { padding: '24px', maxWidth: '600px', margin: '0 auto', paddingBottom: '120px' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  section: {},
  sectionLabel: { fontSize: '10px', fontWeight: '700', color: '#60a5fa', letterSpacing: '1.5px', marginBottom: '8px' },
  uploadBox: {
    border: '1.5px dashed rgba(37,99,235,0.4)', borderRadius: '12px',
    background: 'rgba(37,99,235,0.03)', cursor: 'pointer',
    minHeight: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  uploadInner: { textAlign: 'center', padding: '20px' },
  uploadIconBox: {
    width: '44px', height: '44px', borderRadius: '12px',
    background: 'rgba(37,99,235,0.12)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px',
  },
  uploadText: { fontSize: '13px', fontWeight: '700', color: '#60a5fa' },
  uploadHint: { fontSize: '11px', color: 'rgba(255,255,255,0.25)', marginTop: '4px' },
  preview: { width: '100%', maxHeight: '220px', objectFit: 'cover' },
  categoryGrid: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  catActive: {
    padding: '8px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: '700',
    background: 'rgba(37,99,235,0.2)', border: '1px solid #2563eb', color: '#60a5fa',
  },
  catInactive: {
    padding: '8px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: '600',
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
    color: 'rgba(255,255,255,0.4)',
  },
  input: {
    width: '100%', padding: '13px 14px', borderRadius: '10px',
    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    color: '#fff', fontSize: '14px', boxSizing: 'border-box',
  },
  submitBtn: {
    width: '100%', padding: '15px', borderRadius: '12px',
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    color: '#fff', fontSize: '13px', fontWeight: '800', letterSpacing: '2px',
    boxShadow: '0 4px 24px rgba(37,99,235,0.5)', marginTop: '8px',
  },
};
