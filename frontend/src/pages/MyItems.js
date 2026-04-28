import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/api';
import toast from 'react-hot-toast';

export default function MyItems() {
  const navigate = useNavigate();
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('lost');

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const [lostRes, foundRes] = await Promise.all([
        API.get('/items/lost'),
        API.get('/items/found'),
      ]);
      setLostItems(lostRes.data);
      setFoundItems(foundRes.data);
    } catch (err) {
      toast.error('Failed to load items');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    if (status === 'active') return '#22c55e';
    if (status === 'matched') return '#60a5fa';
    if (status === 'recovered') return '#eab308';
    return 'rgba(255,255,255,0.3)';
  };

  const renderItem = (item, type) => (
    <div key={item.id} style={s.itemCard}>
      <div style={s.itemLeft}>
        {item.image_url ? (
          <img src={item.image_url} alt={item.category} style={s.itemImage} />
        ) : (
          <div style={s.itemImagePlaceholder}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinecap="round">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
          </div>
        )}
      </div>
      <div style={s.itemInfo}>
        <div style={s.itemHeader}>
          <div style={s.itemCategory}>{item.category}</div>
          <div style={{
            ...s.itemStatus,
            color: getStatusColor(item.status),
            background: `${getStatusColor(item.status)}15`,
            border: `1px solid ${getStatusColor(item.status)}30`,
          }}>
            {item.status.toUpperCase()}
          </div>
        </div>
        <div style={s.itemDesc}>{item.description}</div>
        <div style={s.itemMeta}>
          <div style={s.itemMetaRow}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
              stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <span>{item.location}</span>
          </div>
          <div style={s.itemMetaRow}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
              stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            <span>
              {type === 'lost'
                ? new Date(item.lost_at).toLocaleDateString()
                : new Date(item.found_at).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={s.page}>
      <div style={s.header}>
        <button style={s.backBtn} onClick={() => navigate('/dashboard')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
        </button>
        <div>
          <div style={s.headerTitle}>My Items</div>
          <div style={s.headerSub}>Track all your lost and found reports</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={s.tabs}>
        <button
          style={activeTab === 'lost' ? s.tabActive : s.tabInactive}
          onClick={() => setActiveTab('lost')}>
          Lost Items ({loading ? '...' : lostItems.length})
        </button>
        <button
          style={activeTab === 'found' ? s.tabActive : s.tabInactive}
          onClick={() => setActiveTab('found')}>
          Found Items ({loading ? '...' : foundItems.length})
        </button>
      </div>

      <div style={s.content}>
        {loading ? (
          <div style={s.emptyState}>
            <div style={s.emptyText}>Loading...</div>
          </div>
        ) : activeTab === 'lost' ? (
          lostItems.length === 0 ? (
            <div style={s.emptyState}>
              <div style={s.emptyIcon}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
                  stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" strokeLinecap="round">
                  <circle cx="11" cy="11" r="7"/>
                  <path d="m21 21-4.35-4.35"/>
                </svg>
              </div>
              <div style={s.emptyTitle}>No lost items reported</div>
              <div style={s.emptyDesc}>Report a lost item and AI will search for matches</div>
              <button style={s.emptyBtn} onClick={() => navigate('/report-lost')}>
                REPORT LOST ITEM
              </button>
            </div>
          ) : (
            <div style={s.itemsList}>
              {lostItems.map(item => renderItem(item, 'lost'))}
            </div>
          )
        ) : (
          foundItems.length === 0 ? (
            <div style={s.emptyState}>
              <div style={s.emptyIcon}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
                  stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
              </div>
              <div style={s.emptyTitle}>No found items submitted</div>
              <div style={s.emptyDesc}>Help someone recover their belongings</div>
              <button style={s.emptyBtn} onClick={() => navigate('/report-found')}>
                SUBMIT FOUND ITEM
              </button>
            </div>
          ) : (
            <div style={s.itemsList}>
              {foundItems.map(item => renderItem(item, 'found'))}
            </div>
          )
        )}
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
  tabs: {
    display: 'flex', background: '#080810',
    borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '0 24px',
  },
  tabActive: {
    padding: '14px 20px', fontSize: '13px', fontWeight: '700', color: '#60a5fa',
    background: 'none', border: 'none', borderBottom: '2px solid #2563eb',
    marginBottom: '-1px', cursor: 'pointer',
  },
  tabInactive: {
    padding: '14px 20px', fontSize: '13px', fontWeight: '600',
    color: 'rgba(255,255,255,0.35)', background: 'none', border: 'none',
    borderBottom: '2px solid transparent', cursor: 'pointer',
  },
  content: { padding: '24px', maxWidth: '600px', margin: '0 auto', paddingBottom: '120px' },
  itemsList: { display: 'flex', flexDirection: 'column', gap: '10px' },
  itemCard: {
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '14px', padding: '14px', display: 'flex', gap: '14px',
  },
  itemLeft: { flexShrink: 0 },
  itemImage: {
    width: '70px', height: '70px', borderRadius: '10px',
    objectFit: 'cover', border: '1px solid rgba(255,255,255,0.08)',
  },
  itemImagePlaceholder: {
    width: '70px', height: '70px', borderRadius: '10px',
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  itemInfo: { flex: 1, minWidth: 0 },
  itemHeader: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: '6px',
  },
  itemCategory: { fontSize: '14px', fontWeight: '800', color: '#fff' },
  itemStatus: {
    fontSize: '9px', fontWeight: '700', padding: '2px 8px',
    borderRadius: '20px', letterSpacing: '0.5px',
  },
  itemDesc: {
    fontSize: '12px', color: 'rgba(255,255,255,0.5)',
    lineHeight: '1.5', marginBottom: '8px',
    overflow: 'hidden', textOverflow: 'ellipsis',
    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
  },
  itemMeta: { display: 'flex', gap: '12px' },
  itemMetaRow: {
    display: 'flex', alignItems: 'center', gap: '4px',
    fontSize: '11px', color: 'rgba(255,255,255,0.3)',
  },
  emptyState: { textAlign: 'center', padding: '60px 20px' },
  emptyIcon: { marginBottom: '16px' },
  emptyTitle: {
    fontSize: '16px', fontWeight: '700',
    color: 'rgba(255,255,255,0.4)', marginBottom: '8px',
  },
  emptyDesc: {
    fontSize: '13px', color: 'rgba(255,255,255,0.25)',
    lineHeight: '1.6', marginBottom: '20px',
  },
  emptyText: { fontSize: '14px', color: 'rgba(255,255,255,0.3)' },
  emptyBtn: {
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    color: '#fff', padding: '12px 24px', borderRadius: '10px',
    fontSize: '12px', fontWeight: '800', letterSpacing: '1.5px',
    boxShadow: '0 4px 20px rgba(37,99,235,0.4)', cursor: 'pointer', border: 'none',
  },
};