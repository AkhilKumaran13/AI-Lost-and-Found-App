import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMe } from '../api/api';
import API from '../api/api';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ lost: 0, found: 0, matched: 0 });
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(true);
  const role = localStorage.getItem('role') || 'Student';

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [meRes, lostRes, foundRes, matchRes] = await Promise.all([
        getMe(),
        API.get('/items/lost'),
        API.get('/items/found'),
        API.get('/items/matches'),
      ]);
      setUserName(meRes.data.full_name.split(' ')[0]); // First name only
      setStats({
        lost: lostRes.data.length,
        found: foundRes.data.length,
        matched: matchRes.data.length,
      });
    } catch (err) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    toast.success('Signed out successfully');
    navigate('/login');
  };

  return (
    <div style={s.page}>

      {/* Navbar */}
      <div style={s.nav}>
        <div style={s.navLeft}>
          <div style={s.navIcon}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
              stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="7"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
          </div>
          <span style={s.navLogo}>FOUND</span>
        </div>
        <div style={s.navRight}>
          <div style={s.bellWrap} onClick={() => navigate('/notifications')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <div style={s.bellDot}></div>
          </div>
          <button style={s.logoutBtn} onClick={handleLogout}>Sign Out</button>
        </div>
      </div>

      {/* Content */}
      <div style={s.content}>
        <div style={s.greeting}>
          Welcome back{userName ? `, ${userName}` : ''}
        </div>
        <div style={s.greetingSub}>Campus Lost & Found — What do you need help with?</div>
        <div style={s.roleBadge}>{role} · Campus Portal</div>

        {/* Action Cards */}
        <div style={s.grid}>
          <div style={s.lostCard} onClick={() => navigate('/report-lost')}>
            <div style={s.cardIcon}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
                stroke="#fff" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            </div>
            <div style={s.cardTitle}>I Lost Something</div>
            <div style={s.cardDesc}>
              Report a lost item and let our AI engine search for a match across campus
            </div>
            <div style={s.cardBtn}>REPORT LOST ITEM →</div>
          </div>

          <div style={s.foundCard} onClick={() => navigate('/report-found')}>
            <div style={s.cardIcon}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
                stroke="#fff" strokeWidth="2" strokeLinecap="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <div style={s.cardTitle}>I Found Something</div>
            <div style={s.cardDesc}>
              Upload a found item and help a fellow campus member recover their belongings
            </div>
            <div style={s.cardBtn}>SUBMIT FOUND ITEM →</div>
          </div>
        </div>

        {/* Stats — now real! */}
        <div style={s.statsRow}>
          {[
            { n: loading ? '...' : stats.lost,    l: 'Items Reported' },
            { n: loading ? '...' : stats.found,   l: 'Items Found' },
            { n: loading ? '...' : stats.matched, l: 'AI Matches' },
          ].map((stat, i) => (
            <div key={i} style={s.statBox}>
              <div style={s.statNum}>{stat.n}</div>
              <div style={s.statLabel}>{stat.l}</div>
            </div>
          ))}
        </div>

        {/* Notifications shortcut */}
        <div style={s.shortcut} onClick={() => navigate('/notifications')}>
          <div style={s.shortcutLeft}>
            <div style={s.shortcutIcon}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="#60a5fa" strokeWidth="2" strokeLinecap="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
            </div>
            <div>
              <div style={s.shortcutTitle}>View AI Match Results</div>
              <div style={s.shortcutSub}>Check your notifications and matches</div>
            </div>
          </div>
          <div style={s.arrow}>→</div>
        </div>

        {/* My Items shortcut */}
        <div style={s.shortcut} onClick={() => navigate('/my-items')}>
          <div style={s.shortcutLeft}>
            <div style={s.shortcutIcon}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="#60a5fa" strokeWidth="2" strokeLinecap="round">
                <line x1="8" y1="6" x2="21" y2="6"/>
                <line x1="8" y1="12" x2="21" y2="12"/>
                <line x1="8" y1="18" x2="21" y2="18"/>
                <line x1="3" y1="6" x2="3.01" y2="6"/>
                <line x1="3" y1="12" x2="3.01" y2="12"/>
                <line x1="3" y1="18" x2="3.01" y2="18"/>
              </svg>
            </div>
            <div>
              <div style={s.shortcutTitle}>My Items</div>
              <div style={s.shortcutSub}>View all your lost and found reports</div>
            </div>
          </div>
          <div style={s.arrow}>→</div>
        </div>

        {/* Profile shortcut */}
        <div style={s.shortcut} onClick={() => navigate('/profile')}>
          <div style={s.shortcutLeft}>
            <div style={s.shortcutIcon}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="#60a5fa" strokeWidth="2" strokeLinecap="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <div>
              <div style={s.shortcutTitle}>My Profile</div>
              <div style={s.shortcutSub}>View and edit your campus profile</div>
            </div>
          </div>
          <div style={s.arrow}>→</div>
        </div>

        {/* How it works */}
        <div style={s.infoBox}>
          <div style={s.infoTitle}>How AI Matching Works</div>
          <div style={s.steps}>
            {[
              { n: '01', t: 'Report', d: 'Submit your lost or found item with photo and description' },
              { n: '02', t: 'AI Analysis', d: 'CLIP vision model + NLP compares images and descriptions' },
              { n: '03', t: 'Match Found', d: 'System calculates similarity score across all reports' },
              { n: '04', t: 'Notify & Verify', d: 'Owner gets notified privately and verifies with secret identifier' },
            ].map(step => (
              <div key={step.n} style={s.step}>
                <div style={s.stepNum}>{step.n}</div>
                <div>
                  <div style={s.stepTitle}>{step.t}</div>
                  <div style={s.stepDesc}>{step.d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#0d0d1a' },
  nav: {
    background: '#080810', padding: '14px 24px',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
    position: 'sticky', top: 0, zIndex: 100,
  },
  navLeft: { display: 'flex', alignItems: 'center', gap: '10px' },
  navIcon: {
    width: '28px', height: '28px', borderRadius: '8px',
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 2px 10px rgba(37,99,235,0.4)',
  },
  navLogo: { fontSize: '14px', fontWeight: '900', color: '#fff', letterSpacing: '4px' },
  navRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  bellWrap: {
    position: 'relative', cursor: 'pointer',
    width: '32px', height: '32px', borderRadius: '8px',
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute', top: '6px', right: '6px',
    width: '7px', height: '7px', background: '#ef4444',
    borderRadius: '50%', border: '1px solid #080810',
  },
  logoutBtn: {
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
    color: 'rgba(255,255,255,0.6)', padding: '7px 14px',
    borderRadius: '8px', fontSize: '12px', cursor: 'pointer',
  },
  content: { padding: '32px 24px', maxWidth: '860px', margin: '0 auto', paddingBottom: '120px' },
  greeting: { fontSize: '28px', fontWeight: '900', color: '#fff', marginBottom: '6px' },
  greetingSub: { fontSize: '14px', color: 'rgba(255,255,255,0.35)', marginBottom: '12px' },
  roleBadge: {
    display: 'inline-block', background: 'rgba(37,99,235,0.12)',
    border: '1px solid rgba(37,99,235,0.25)', color: '#60a5fa',
    fontSize: '11px', fontWeight: '700', padding: '4px 10px',
    borderRadius: '6px', letterSpacing: '1px', marginBottom: '28px',
  },
  grid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '16px', marginBottom: '20px',
  },
  lostCard: {
    background: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)',
    borderRadius: '16px', padding: '28px', cursor: 'pointer',
    border: '1px solid rgba(37,99,235,0.3)',
  },
  foundCard: {
    background: 'linear-gradient(135deg, #1e3a5a, #2563eb)',
    borderRadius: '16px', padding: '28px', cursor: 'pointer',
    border: '1px solid rgba(37,99,235,0.2)',
  },
  cardIcon: { marginBottom: '16px' },
  cardTitle: { fontSize: '20px', fontWeight: '800', color: '#fff', marginBottom: '8px' },
  cardDesc: {
    fontSize: '13px', color: 'rgba(255,255,255,0.6)',
    lineHeight: '1.6', marginBottom: '20px',
  },
  cardBtn: {
    fontSize: '11px', fontWeight: '800',
    color: 'rgba(255,255,255,0.8)', letterSpacing: '1px',
  },
  statsRow: { display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' },
  statBox: {
    flex: 1, minWidth: '100px', background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px',
    padding: '16px', textAlign: 'center',
  },
  statNum: { fontSize: '28px', fontWeight: '900', color: '#2563eb' },
  statLabel: {
    fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '4px',
    textTransform: 'uppercase', letterSpacing: '0.5px',
  },
  shortcut: {
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '12px', padding: '16px 20px', marginBottom: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    cursor: 'pointer',
  },
  shortcutLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  shortcutIcon: {
    width: '36px', height: '36px', borderRadius: '10px',
    background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(37,99,235,0.2)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  shortcutTitle: { fontSize: '14px', fontWeight: '700', color: '#fff' },
  shortcutSub: { fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '2px' },
  arrow: { fontSize: '18px', color: 'rgba(255,255,255,0.3)' },
  infoBox: {
    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '16px', padding: '24px', marginTop: '6px',
  },
  infoTitle: {
    fontSize: '14px', fontWeight: '800', color: '#fff',
    letterSpacing: '1px', marginBottom: '20px',
  },
  steps: { display: 'flex', flexDirection: 'column', gap: '16px' },
  step: { display: 'flex', alignItems: 'flex-start', gap: '14px' },
  stepNum: {
    fontSize: '11px', fontWeight: '900', color: '#2563eb',
    background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(37,99,235,0.25)',
    width: '32px', height: '32px', borderRadius: '8px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  stepTitle: { fontSize: '13px', fontWeight: '700', color: '#fff', marginBottom: '2px' },
  stepDesc: { fontSize: '12px', color: 'rgba(255,255,255,0.4)', lineHeight: '1.5' },
};