import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getNotifications, markNotificationRead, acceptHandover, declineHandover } from '../api/api';
import toast from 'react-hot-toast';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const getMatchStatus = (notif) =>
    String(notif.match_status || '').trim().toLowerCase();

  const canSendVerification = (notif) =>
    Boolean(notif.can_verify) || (Boolean(notif.is_owner) && getMatchStatus(notif) === 'pending');

  const fetchNotifications = async () => {
    try {
      const res = await getNotifications();
      setNotifications(res.data);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, is_read: true } : n)
      );
    } catch {}
  };

  const handleAccept = async (matchId, notifId) => {
    setActionLoading(matchId + '_accept');
    try {
      await acceptHandover(matchId);
      await markNotificationRead(notifId);
      toast.success('Handover accepted! Chat is now open.');
      fetchNotifications();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to accept');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDecline = async (matchId, notifId) => {
    setActionLoading(matchId + '_decline');
    try {
      await declineHandover(matchId);
      await markNotificationRead(notifId);
      toast.success('Handover declined.');
      fetchNotifications();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to decline');
    } finally {
      setActionLoading(null);
    }
  };

  const handleVerify = async (notif) => {
    if (!notif.is_read) await handleRead(notif.id);
    navigate('/verify', {
      state: {
        matchId: notif.match_id,
        itemCategory: notif.item_category || 'item'
      }
    });
  };

  const handleNotifPress = async (notif) => {
    if (!notif.is_read) await handleRead(notif.id);
    if (getMatchStatus(notif) === 'confirmed') {
      navigate(`/chat?matchId=${notif.match_id}`);
    }
  };

  const getStatusBadge = (notif) => {
    const matchStatus = getMatchStatus(notif);
    if (notif.is_finder && matchStatus === 'owner_verified') {
      return { label: 'Action Required', color: '#eab308', bg: 'rgba(234,179,8,0.12)' };
    }
    if (canSendVerification(notif)) {
      return { label: 'Verify Now', color: '#a78bfa', bg: 'rgba(167,139,250,0.12)' };
    }
    switch (matchStatus) {
      case 'confirmed': return { label: 'Chat Open', color: '#22c55e', bg: 'rgba(34,197,94,0.12)' };
      case 'owner_verified': return { label: 'Pending Finder', color: '#60a5fa', bg: 'rgba(96,165,250,0.12)' };
      case 'declined': return { label: 'Declined', color: '#ef4444', bg: 'rgba(239,68,68,0.12)' };
      case 'pending': return { label: 'AI Match', color: '#a78bfa', bg: 'rgba(167,139,250,0.12)' };
      default: return { label: 'Update', color: '#94a3b8', bg: 'rgba(148,163,184,0.08)' };
    }
  };

  const getIcon = (notif) => {
    const matchStatus = getMatchStatus(notif);
    if (notif.is_finder && matchStatus === 'owner_verified') return '📦';
    if (canSendVerification(notif)) return '🤖';
    if (matchStatus === 'confirmed') return '💬';
    if (matchStatus === 'declined') return '❌';
    if (matchStatus === 'owner_verified') return '⏳';
    return '🔔';
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  if (loading) {
    return (
      <div style={s.page}>
        <div style={s.center}>
          <div style={s.spinner} />
          <p style={{ color: 'rgba(255,255,255,0.4)', marginTop: 16 }}>Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Notifications</h1>
          {unreadCount > 0 && (
            <p style={s.subtitle}>{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && (
          <div style={s.badge}>{unreadCount}</div>
        )}
      </div>

      {notifications.length === 0 ? (
        <div style={s.empty}>
          <div style={s.emptyIcon}>🔔</div>
          <p style={s.emptyText}>No notifications yet</p>
          <p style={s.emptySubText}>You'll be notified when AI finds a match for your items</p>
        </div>
      ) : (
        <div style={s.list}>
          {notifications.map(notif => {
            const badge = getStatusBadge(notif);
            const matchStatus = getMatchStatus(notif);

            // Finder needs to accept/decline handover
            const isHandoverPending = notif.is_finder && matchStatus === 'owner_verified';

            // Owner needs to Send Verification (AI matched, not yet verified)
            const isOwnerPendingVerify = canSendVerification(notif);

            // Owner waiting for finder to respond
            const isWaitingForFinder = !notif.is_finder && matchStatus === 'owner_verified';

            // Chat is open
            const isConfirmed = matchStatus === 'confirmed';
            const showFoundItemPreview = !notif.is_finder && notif.found_item_image_url;

            return (
              <div
                key={notif.id}
                onClick={() => handleNotifPress(notif)}
                style={{
                  ...s.card,
                  cursor: 'pointer',
                  borderColor: notif.is_read ? 'rgba(255,255,255,0.07)' : 'rgba(37,99,235,0.4)',
                  background: notif.is_read
                    ? 'rgba(255,255,255,0.03)'
                    : isOwnerPendingVerify
                      ? 'rgba(167,139,250,0.06)'
                      : 'rgba(37,99,235,0.06)',
                }}
              >
                <div style={s.cardTop}>
                  <div style={s.iconWrap}>{getIcon(notif)}</div>
                  <div style={s.cardContent}>
                    <div style={s.cardRow}>
                      <span style={{ ...s.statusBadge, color: badge.color, background: badge.bg }}>
                        {badge.label}
                      </span>
                      {!notif.is_read && <div style={s.dot} />}
                    </div>
                    <p style={s.message}>{notif.message}</p>
                    <p style={s.time}>
                      {new Date(notif.created_at).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>

                {/* ✅ OWNER: AI matched → show Send Verification button */}
                {showFoundItemPreview && (
                  <div style={s.foundPreview}>
                    <img
                      src={notif.found_item_image_url}
                      alt={notif.item_category ? `Found ${notif.item_category}` : 'Found item'}
                      style={s.foundImage}
                    />
                    <div style={s.foundInfo}>
                      <div style={s.foundLabel}>Found item photo</div>
                      {notif.found_item_description && (
                        <p style={s.foundText}>{notif.found_item_description}</p>
                      )}
                      {notif.found_item_location && (
                        <p style={s.foundMeta}>Found at {notif.found_item_location}</p>
                      )}
                    </div>
                  </div>
                )}

                {isOwnerPendingVerify && (
                  <div style={s.actions}>
                    <button
                      style={s.verifyBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleVerify(notif);
                      }}
                    >
                      Send Verification
                    </button>
                  </div>
                )}

                {/* ⏳ OWNER: waiting for finder to respond */}
                {isWaitingForFinder && (
                  <div style={s.waitingBox}>
                    <p style={s.waitingText}>⏳ Waiting for the finder to accept your handover request...</p>
                  </div>
                )}

                {/* 📦 FINDER: owner verified → Accept or Decline */}
                {isHandoverPending && (
                  <div style={s.actions} onClick={e => e.stopPropagation()}>
                    <button
                      style={{
                        ...s.acceptBtn,
                        opacity: actionLoading === notif.match_id + '_accept' ? 0.6 : 1
                      }}
                      disabled={!!actionLoading}
                      onClick={() => handleAccept(notif.match_id, notif.id)}
                    >
                      {actionLoading === notif.match_id + '_accept' ? 'Accepting...' : '✅ Accept Handover'}
                    </button>
                    <button
                      style={{
                        ...s.declineBtn,
                        opacity: actionLoading === notif.match_id + '_decline' ? 0.6 : 1
                      }}
                      disabled={!!actionLoading}
                      onClick={() => handleDecline(notif.match_id, notif.id)}
                    >
                      {actionLoading === notif.match_id + '_decline' ? 'Declining...' : '❌ Decline'}
                    </button>
                  </div>
                )}

                {/* 💬 Chat open → Go to Chat */}
                {isConfirmed && (
                  <div style={s.actions}>
                    <button
                      style={s.chatBtn}
                      onClick={() => navigate(`/chat?matchId=${notif.match_id}`)}
                    >
                      💬 Open Chat
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div style={{ height: 100 }} />
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#0d0d1a', padding: '0 16px', fontFamily: 'system-ui, sans-serif' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '56px 0 20px' },
  title: { color: '#fff', fontSize: '26px', fontWeight: '800', margin: 0 },
  subtitle: { color: 'rgba(255,255,255,0.4)', fontSize: '13px', margin: '4px 0 0' },
  badge: { background: '#2563eb', color: '#fff', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '700' },
  list: { display: 'flex', flexDirection: 'column', gap: '12px' },
  card: { borderRadius: '16px', border: '1px solid', padding: '16px', transition: 'all 0.2s' },
  cardTop: { display: 'flex', gap: '12px', alignItems: 'flex-start' },
  iconWrap: { fontSize: '24px', minWidth: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' },
  cardContent: { flex: 1 },
  cardRow: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' },
  statusBadge: { fontSize: '10px', fontWeight: '700', letterSpacing: '0.5px', padding: '3px 8px', borderRadius: '20px' },
  dot: { width: 8, height: 8, borderRadius: '50%', background: '#2563eb', marginLeft: 'auto' },
  message: { color: 'rgba(255,255,255,0.8)', fontSize: '14px', lineHeight: '1.5', margin: '0 0 6px' },
  time: { color: 'rgba(255,255,255,0.3)', fontSize: '12px', margin: 0 },
  foundPreview: { display: 'flex', gap: '12px', marginTop: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '10px' },
  foundImage: { width: 86, height: 86, borderRadius: '10px', objectFit: 'cover', flexShrink: 0, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)' },
  foundInfo: { flex: 1, minWidth: 0 },
  foundLabel: { color: '#60a5fa', fontSize: '11px', fontWeight: '800', letterSpacing: '0.7px', textTransform: 'uppercase', marginBottom: '6px' },
  foundText: { color: 'rgba(255,255,255,0.65)', fontSize: '13px', lineHeight: '1.4', margin: '0 0 6px', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' },
  foundMeta: { color: 'rgba(255,255,255,0.35)', fontSize: '12px', lineHeight: '1.4', margin: 0 },
  actions: { display: 'flex', gap: '10px', marginTop: '14px' },
  verifyBtn: { flex: 1, padding: '12px', borderRadius: '10px', background: 'linear-gradient(135deg, rgba(167,139,250,0.2), rgba(139,92,246,0.15))', border: '1px solid rgba(167,139,250,0.5)', color: '#a78bfa', fontSize: '14px', fontWeight: '700', cursor: 'pointer', letterSpacing: '0.3px' },
  acceptBtn: { flex: 1, padding: '11px', borderRadius: '10px', background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.4)', color: '#22c55e', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  declineBtn: { flex: 1, padding: '11px', borderRadius: '10px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  chatBtn: { flex: 1, padding: '11px', borderRadius: '10px', background: 'rgba(37,99,235,0.15)', border: '1px solid rgba(37,99,235,0.4)', color: '#60a5fa', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  waitingBox: { marginTop: '12px', background: 'rgba(96,165,250,0.06)', border: '1px solid rgba(96,165,250,0.15)', borderRadius: '10px', padding: '10px 12px' },
  waitingText: { color: 'rgba(96,165,250,0.7)', fontSize: '13px', margin: 0, lineHeight: '1.4' },
  empty: { textAlign: 'center', marginTop: '80px' },
  emptyIcon: { fontSize: '56px', marginBottom: '16px' },
  emptyText: { color: '#fff', fontSize: '18px', fontWeight: '700', margin: '0 0 8px' },
  emptySubText: { color: 'rgba(255,255,255,0.35)', fontSize: '14px', lineHeight: '1.5' },
  center: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' },
  spinner: { width: 36, height: 36, border: '3px solid rgba(255,255,255,0.1)', borderTop: '3px solid #2563eb', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
};
