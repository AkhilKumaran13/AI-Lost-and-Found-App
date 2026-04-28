import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { verifyOwnership } from '../api/api';
import toast from 'react-hot-toast';

export default function Verify() {
  const navigate = useNavigate();
  const location = useLocation();
  const matchId = location.state?.matchId || '';
  const itemCategory = location.state?.itemCategory || 'item';

  const [claimMessage, setClaimMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!matchId) {
      toast.error('No match selected. Go back and try again.');
      return;
    }
    if (!claimMessage.trim()) {
      toast.error('Please enter a verification message for the finder');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('secret_identifier', claimMessage.trim());
      await verifyOwnership(matchId, formData);
      setSent(true);
      toast.success('Your message was sent to the finder.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to send verification message.'));
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div style={s.page}>
        <div style={s.card}>
          <div style={s.successIcon}>OK</div>
          <h2 style={s.successTitle}>Message Sent</h2>
          <p style={s.successText}>
            The finder has received your verification message for the {itemCategory}. If they accept your claim, chat will open so you can arrange pickup.
          </p>
          <p style={s.successHint}>
            Keep an eye on your notifications. You will be alerted when the finder responds.
          </p>
          <button style={s.btn} onClick={() => navigate('/notifications')}>
            Go to Notifications
          </button>
          <button style={s.outlineBtn} onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        <button style={s.back} onClick={() => navigate(-1)}>Back</button>

        <div style={s.logoIcon}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
            stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>

        <h1 style={s.title}>Send Verification</h1>
        <p style={s.subtitle}>
          Tell the finder something that helps them decide whether this {itemCategory} belongs to you.
        </p>

        <div style={s.infoBox}>
          <span style={s.infoIcon}>i</span>
          <p style={s.infoText}>
            Mention unique marks, stickers, scratches, engravings, contents, or any detail the finder can check.
          </p>
        </div>

        <form onSubmit={handleVerify} style={s.form}>
          <div style={s.fieldWrap}>
            <div style={s.fieldLabel}>MESSAGE TO FINDER</div>
            <textarea
              style={{ ...s.input, height: 110, resize: 'vertical' }}
              placeholder="e.g. It has a blue sticker on the back and a scratch near the camera..."
              value={claimMessage}
              onChange={e => setClaimMessage(e.target.value)}
              required
              autoFocus
            />
          </div>

          <button
            type="submit"
            style={{ ...s.btn, opacity: loading ? 0.7 : 1, marginTop: 8 }}
            disabled={loading}
          >
            {loading ? 'Sending...' : 'Send to Finder'}
          </button>
        </form>

        <div style={s.flowBox}>
          <p style={s.flowTitle}>What happens next?</p>
          <div style={s.flowStep}>
            <div style={s.flowDot} />
            <p style={s.flowText}>Your message is sent to the finder</p>
          </div>
          <div style={s.flowStep}>
            <div style={s.flowDot} />
            <p style={s.flowText}>The finder reviews your details and accepts or declines</p>
          </div>
          <div style={s.flowStep}>
            <div style={s.flowDot} />
            <p style={s.flowText}>If accepted, chat opens to arrange pickup</p>
          </div>
        </div>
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
  page: { minHeight: '100vh', background: 'linear-gradient(160deg, #080810 0%, #0a1628 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: 'system-ui, sans-serif' },
  card: { width: '100%', maxWidth: '420px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '28px 24px', backdropFilter: 'blur(20px)' },
  back: { background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', fontSize: '14px', cursor: 'pointer', padding: '0 0 20px', display: 'block' },
  logoIcon: { width: '52px', height: '52px', borderRadius: '16px', background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 8px 32px rgba(37,99,235,0.45)' },
  title: { color: '#fff', fontSize: '22px', fontWeight: '800', textAlign: 'center', margin: '0 0 8px' },
  subtitle: { color: 'rgba(255,255,255,0.45)', fontSize: '14px', textAlign: 'center', lineHeight: '1.5', margin: '0 0 20px' },
  infoBox: { display: 'flex', gap: '10px', background: 'rgba(37,99,235,0.08)', border: '1px solid rgba(37,99,235,0.2)', borderRadius: '12px', padding: '12px', marginBottom: '20px', alignItems: 'flex-start' },
  infoIcon: { width: 20, height: 20, minWidth: 20, borderRadius: '50%', background: 'rgba(96,165,250,0.18)', color: '#60a5fa', fontSize: '12px', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  infoText: { color: 'rgba(255,255,255,0.5)', fontSize: '13px', lineHeight: '1.5', margin: 0 },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  fieldWrap: {},
  fieldLabel: { fontSize: '10px', fontWeight: '700', color: '#60a5fa', letterSpacing: '1px', marginBottom: '6px' },
  input: { width: '100%', padding: '13px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '15px', boxSizing: 'border-box', outline: 'none' },
  btn: { width: '100%', padding: '14px', borderRadius: '10px', background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff', fontSize: '14px', fontWeight: '800', letterSpacing: '1px', border: 'none', cursor: 'pointer', boxShadow: '0 4px 20px rgba(37,99,235,0.4)' },
  outlineBtn: { width: '100%', padding: '13px', borderRadius: '10px', background: 'transparent', color: 'rgba(255,255,255,0.4)', fontSize: '14px', fontWeight: '600', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', marginTop: '10px' },
  successIcon: { width: 58, height: 58, borderRadius: '50%', margin: '0 auto 16px', background: 'rgba(34,197,94,0.14)', border: '1px solid rgba(34,197,94,0.35)', color: '#22c55e', fontSize: '15px', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  successTitle: { color: '#fff', fontSize: '22px', fontWeight: '800', textAlign: 'center', margin: '0 0 12px' },
  successText: { color: 'rgba(255,255,255,0.6)', fontSize: '14px', textAlign: 'center', lineHeight: '1.6', margin: '0 0 12px' },
  successHint: { color: 'rgba(255,255,255,0.35)', fontSize: '13px', textAlign: 'center', lineHeight: '1.5', margin: '0 0 24px' },
  flowBox: { marginTop: '24px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '14px 16px' },
  flowTitle: { color: 'rgba(255,255,255,0.5)', fontSize: '11px', fontWeight: '700', letterSpacing: '1px', margin: '0 0 12px', textTransform: 'uppercase' },
  flowStep: { display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '10px' },
  flowDot: { width: 6, height: 6, borderRadius: '50%', background: '#2563eb', marginTop: 6, minWidth: 6 },
  flowText: { color: 'rgba(255,255,255,0.5)', fontSize: '13px', lineHeight: '1.4', margin: 0 },
};
