import { useNavigate, useLocation } from 'react-router-dom';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    {
      path: '/dashboard',
      label: 'Home',
      icon: (active) => (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
          stroke={active ? '#60a5fa' : 'rgba(255,255,255,0.3)'}
          strokeWidth="2" strokeLinecap="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
      ),
    },
    {
      path: '/report-lost',
      label: 'Lost',
      icon: (active) => (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
          stroke={active ? '#60a5fa' : 'rgba(255,255,255,0.3)'}
          strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      ),
    },
    {
      path: '/report-found',
      label: 'Found',
      icon: (active) => (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
          stroke={active ? '#60a5fa' : 'rgba(255,255,255,0.3)'}
          strokeWidth="2" strokeLinecap="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
      ),
    },
    {
      path: '/notifications',
      label: 'Alerts',
      icon: (active) => (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
          stroke={active ? '#60a5fa' : 'rgba(255,255,255,0.3)'}
          strokeWidth="2" strokeLinecap="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
      ),
    },
    {
      path: '/profile',
      label: 'Profile',
      icon: (active) => (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
          stroke={active ? '#60a5fa' : 'rgba(255,255,255,0.3)'}
          strokeWidth="2" strokeLinecap="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
      ),
    },
  ];

  const hideOn = ['/login', '/register', '/chat', '/verify'];
  if (hideOn.includes(location.pathname)) return null;

  return (
    <div style={s.nav}>
      {tabs.map(tab => {
        const active = location.pathname === tab.path;
        return (
          <button
            key={tab.path}
            style={s.tab}
            onClick={() => navigate(tab.path)}>
            <div style={{
              ...s.iconWrap,
              background: active
                ? 'rgba(37,99,235,0.15)'
                : 'transparent',
            }}>
              {tab.icon(active)}
            </div>
            <div style={{
              ...s.label,
              color: active ? '#60a5fa' : 'rgba(255,255,255,0.3)',
              fontWeight: active ? '700' : '500',
            }}>
              {tab.label}
            </div>
          </button>
        );
      })}
    </div>
  );
}

const s = {
  nav: {
    position: 'fixed', bottom: 0, left: 0, right: 0,
    background: '#080810',
    borderTop: '1px solid rgba(255,255,255,0.07)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-around',
    padding: '8px 0 calc(8px + env(safe-area-inset-bottom))',
    zIndex: 1000,
    backdropFilter: 'blur(20px)',
  },
  tab: {
    flex: 1, display: 'flex', flexDirection: 'column',
    alignItems: 'center', gap: '4px',
    background: 'none', padding: '4px 0',
  },
  iconWrap: {
    width: '44px', height: '36px', borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 0.2s',
  },
  label: {
    fontSize: '10px', letterSpacing: '0.3px',
    transition: 'color 0.2s',
  },
};