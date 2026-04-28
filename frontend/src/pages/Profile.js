import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMe } from '../api/api';
import API from '../api/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ lost: 0, found: 0, matched: 0 });
  const [loading, setLoading] = useState(true);
  const role = localStorage.getItem('role') || 'Student';

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const [meRes, itemsRes, foundRes, matchRes] = await Promise.all([
        getMe(),
        API.get('/items/lost'),
        API.get('/items/found'),
        API.get('/items/matches'),
      ]);
      setProfile(meRes.data);
      setStats({
        lost: itemsRes.data.length,
        found: foundRes.data.length,
        matched: matchRes.data.length,
      });
    } catch (err) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    toast.success('Signed out successfully');
    navigate('/login');
  };

  const menuItems = [
    {
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/></svg>,
      title: 'My Lost Items',
      sub: 'View all your lost item reports',
      action: () => navigate('/my-items'),
    },
    {
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
      title: 'Items I Found',
      sub: 'View items you have submitted',
      action: () => navigate('/my-items'),
    },
    {
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
      title: 'Notifications',
      sub: 'View AI match notifications',
      action: () => navigate('/notifications'),
    },
  ];

  return (
    <div style={s.page}>

      {/* Header */}
      <div style={s.header}>
        <button style={s.backBtn} onClick={() => navigate('/dashboard')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
        </button>
        <div>
          <div style={s.headerTitle}>My Profile</div>
          <div style={s.headerSub}>Campus Lost & Found Account</div>
        </div>
      </div>

      {/* Profile Card */}
      <div style={s.profileCard}>
        <div style={s.avatarWrap}>
          <div style={s.avatar}>
            {loading ? '...' : getInitials(profile?.full_name)}
          </div>
          <div style={s.avatarGlow}></div>
        </div>
        <div style={s.profileName}>
          {loading ? 'Loading...' : profile?.full_name || 'Unknown User'}
        </div>
        <div style={s.profileEmail}>
          {loading ? '' : profile?.college_email || ''}
        </div>
        <div style={s.profileBadge}>{role} · Campus Portal</div>

        {/* Stats */}
        <div style={s.statsRow}>
          <div style={s.statBox}>
            <div style={s.statNum}>{loading ? '...' : stats.lost}</div>
            <div style={s.statLabel}>Lost</div>
          </div>
          <div style={s.statDivider}></div>
          <div style={s.statBox}>
            <div style={s.statNum}>{loading ? '...' : stats.found}</div>
            <div style={s.statLabel}>Found</div>
          </div>
          <div style={s.statDivider}></div>
          <div style={s.statBox}>
            <div style={s.statNum}>{loading ? '...' : stats.matched}</div>
            <div style={s.statLabel}>Matched</div>
          </div>
        </div>
      </div>

      {/* Menu */}
      <div style={s.content}>

        {/* Student ID Card */}
        {!loading && profile && (
          <div style={s.idCard}>
            <div style={s.idRow}>
              <span style={s.idLabel}>Student ID</span>
              <span style={s.idValue}>{profile.student_id}</span>
            </div>
            {profile.phone && (
              <div style={s.idRow}>
                <span style={s.idLabel}>Phone</span>
                <span style={s.idValue}>{profile.phone}</span>
              </div>
            )}
            <div style={s.idRow}>
              <span style={s.idLabel}>Member Since</span>
              <span style={s.idValue}>
                {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
            </div>
          </div>
        )}

        <div style={s.sectionLabel}>QUICK ACCESS</div>
        <div style={s.menuList}>
          {menuItems.map((item, i) => (
            <div key={i} style={s.menuItem} onClick={item.action}>
              <div style={s.menuIcon}>{item.icon}</div>
              <div style={s.menuInfo}>
                <div style={s.menuTitle}>{item.title}</div>
                <div style={s.menuSub}>{item.sub}</div>
              </div>
              <div style={s.menuArrow}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                  stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeLinecap="round">
                  <path d="M9 18l6-6-6-6"/>
                </svg>
              </div>
            </div>
          ))}
        </div>

        <div style={s.sectionLabel}>ACCOUNT</div>
        <div style={s.menuList}>
          <div style={s.menuItem}>
            <div style={s.menuIcon}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="#60a5fa" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
            </div>
            <div style={s.menuInfo}>
              <div style={s.menuTitle}>Settings</div>
              <div style={s.menuSub}>App preferences and account settings</div>
            </div>
            <div style={s.menuArrow}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeLinecap="round">
                <path d="M9 18l6-6-6-6"/>
              </svg>
            </div>
          </div>

          <div style={s.menuItem}>
            <div style={s.menuIcon}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="#60a5fa" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            </div>
            <div style={s.menuInfo}>
              <div style={s.menuTitle}>About FOUND</div>
              <div style={s.menuSub}>AI-powered campus lost & found system</div>
            </div>
            <div style={s.menuArrow}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeLinecap="round">
                <path d="M9 18l6-6-6-6"/>
              </svg>
            </div>
          </div>
        </div>

        {/* Sign Out */}
        <button style={s.signOutBtn} onClick={handleLogout}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="#ef4444" strokeWidth="2" strokeLinecap="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          SIGN OUT
        </button>

        <div style={s.version}>FOUND v1.0 · AI-Powered Campus Lost & Found</div>
      </div>
    </div>
  );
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
    color: 'rgba(255,255,255,0.6)', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: '16px', fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '1px' },
  profileCard: {
    background: 'linear-gradient(160deg, #080810 0%, #0a1628 100%)',
    padding: '36px 24px', textAlign: 'center',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
  },
  avatarWrap: { position: 'relative', display: 'inline-block', marginBottom: '14px' },
  avatar: {
    width: '72px', height: '72px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '24px', fontWeight: '900', color: '#fff',
    boxShadow: '0 8px 32px rgba(37,99,235,0.5)',
  },
  avatarGlow: {
    position: 'absolute', inset: '-4px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #2563eb33, #1d4ed833)',
    zIndex: -1,
  },
  profileName: { fontSize: '22px', fontWeight: '900', color: '#fff', marginBottom: '4px' },
  profileEmail: { fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginBottom: '12px' },
  profileBadge: {
    display: 'inline-block', background: 'rgba(37,99,235,0.12)',
    border: '1px solid rgba(37,99,235,0.25)', color: '#60a5fa',
    fontSize: '11px', fontWeight: '700', padding: '4px 12px',
    borderRadius: '20px', letterSpacing: '1px', marginBottom: '24px',
  },
  statsRow: {
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px',
    padding: '16px', maxWidth: '320px', margin: '0 auto',
  },
  statBox: { flex: 1, textAlign: 'center' },
  statNum: { fontSize: '24px', fontWeight: '900', color: '#60a5fa' },
  statLabel: {
    fontSize: '10px', color: 'rgba(255,255,255,0.35)',
    textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '2px',
  },
  statDivider: { width: '1px', height: '40px', background: 'rgba(255,255,255,0.08)' },
  content: { padding: '24px', maxWidth: '600px', margin: '0 auto', paddingBottom: '120px' },
  idCard: {
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '14px', padding: '16px', marginBottom: '24px',
  },
  idRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    paddingBottom: '10px', marginBottom: '10px',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  idLabel: { fontSize: '11px', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  idValue: { fontSize: '13px', fontWeight: '700', color: '#fff' },
  sectionLabel: {
    fontSize: '10px', fontWeight: '800', color: '#60a5fa',
    letterSpacing: '2px', marginBottom: '10px', marginTop: '8px',
    borderLeft: '2px solid #2563eb', paddingLeft: '8px',
  },
  menuList: { marginBottom: '20px' },
  menuItem: {
    display: 'flex', alignItems: 'center', gap: '14px',
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '12px', padding: '14px 16px', marginBottom: '8px', cursor: 'pointer',
  },
  menuIcon: {
    width: '36px', height: '36px', borderRadius: '10px',
    background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(37,99,235,0.2)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  menuInfo: { flex: 1 },
  menuTitle: { fontSize: '14px', fontWeight: '700', color: '#fff' },
  menuSub: { fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '2px' },
  menuArrow: { flexShrink: 0 },
  signOutBtn: {
    width: '100%', padding: '14px', borderRadius: '12px',
    background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
    color: '#ef4444', fontSize: '13px', fontWeight: '800', letterSpacing: '1.5px',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    marginBottom: '20px', cursor: 'pointer',
  },
  version: {
    textAlign: 'center', fontSize: '11px',
    color: 'rgba(255,255,255,0.15)', letterSpacing: '1px',
  },
};