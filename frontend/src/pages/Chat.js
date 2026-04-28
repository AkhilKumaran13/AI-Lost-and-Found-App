import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { getMe, getMessages, sendMessage } from '../api/api';
import toast from 'react-hot-toast';

export default function Chat() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const matchId = searchParams.get('matchId') || location.state?.matchId || '';
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState('');
  const bottomRef = useRef(null);

  const isMyMessage = useCallback((msg) => {
    return Boolean(msg.is_mine) || (
      currentUserId &&
      msg.sender_id &&
      String(msg.sender_id) === String(currentUserId)
    );
  }, [currentUserId]);

  const fetchMessages = useCallback(async () => {
    if (!matchId) {
      setLoading(false);
      return;
    }
    try {
      const res = await getMessages(matchId);
      setMessages(res.data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load messages'));
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    async function fetchCurrentUser() {
      try {
        const res = await getMe();
        setCurrentUserId(res.data.id);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load your profile'));
      }
    }
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    if (!matchId) {
      toast.error('No match selected. Please open chat from notifications.');
      return;
    }
    setSending(true);
    try {
      const messageText = newMessage.trim();
      const res = await sendMessage({ match_id: matchId, message: messageText });
      setMessages(prev => [
        ...prev,
        {
          ...res.data,
          message: messageText,
          is_mine: true,
          sender_id: res.data.sender_id || currentUserId,
        }
      ]);
      setNewMessage('');
      fetchMessages();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to send message'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={s.page}>

      {/* Header */}
      <div style={s.header}>
        <button style={s.backBtn} onClick={() => navigate('/notifications')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
        </button>
        <div style={s.headerInfo}>
          <div style={s.headerAvatar}>F</div>
          <div>
            <div style={s.headerTitle}>Secure Chat</div>
            <div style={s.headerSub}>End-to-end private conversation</div>
          </div>
        </div>
        <div style={s.secureBadge}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
            stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round">
            <rect x="3" y="11" width="18" height="11" rx="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          Secure
        </div>
      </div>

      {/* Match Info Banner */}
      <div style={s.matchBanner}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke="#60a5fa" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7"/>
          <path d="m21 21-4.35-4.35"/>
        </svg>
        <span>AI matched your lost item - verify ownership before sharing personal details</span>
      </div>

      {/* Messages */}
      <div style={s.messagesWrap}>
        {loading ? (
          <div style={s.loadingWrap}>
            <div style={s.loadingText}>Loading messages...</div>
          </div>
        ) : messages.length === 0 ? (
          <div style={s.emptyWrap}>
            <div style={s.emptyIcon}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
                stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" strokeLinecap="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <div style={s.emptyTitle}>No messages yet</div>
            <div style={s.emptyDesc}>
              Start the conversation to arrange item recovery
            </div>
          </div>
        ) : (
          <div style={s.messagesList}>

            {/* Date separator */}
            <div style={s.dateSeparator}>Today</div>

            {messages.map((msg) => {
              const mine = isMyMessage(msg);
              return (
                <div key={msg.id} style={{
                  ...s.msgWrap,
                  justifyContent: mine ? 'flex-end' : 'flex-start',
                }}>
                  {!mine && (
                    <div style={s.msgAvatar}>F</div>
                  )}
                  <div style={{
                    ...s.msgBubble,
                    ...(mine ? s.myBubble : s.theirBubble),
                  }}>
                    <div style={s.msgText}>{msg.message}</div>
                    <div style={{
                      ...s.msgTime,
                      textAlign: mine ? 'right' : 'left',
                      color: mine
                        ? 'rgba(255,255,255,0.5)'
                        : 'rgba(255,255,255,0.3)',
                    }}>
                      {new Date(msg.sent_at).toLocaleTimeString([], {
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </div>
                  </div>
                  {mine && (
                    <div style={s.myAvatar}>Y</div>
                  )}
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div style={s.inputWrap}>
        <form onSubmit={handleSend} style={s.inputForm}>
          <input
            style={s.input}
            placeholder="Type a message..."
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            disabled={sending}
          />
          <button
            type="submit"
            style={{
              ...s.sendBtn,
              opacity: (!newMessage.trim() || sending) ? 0.5 : 1
            }}
            disabled={!newMessage.trim() || sending}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </form>
        <div style={s.inputHint}>
          Messages are private and only visible to you and the finder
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
  page: {
    height: '100vh', background: '#0d0d1a',
    display: 'flex', flexDirection: 'column', overflow: 'hidden',
  },
  header: {
    background: '#080810', padding: '14px 20px',
    display: 'flex', alignItems: 'center', gap: '12px',
    borderBottom: '1px solid rgba(255,255,255,0.07)', flexShrink: 0,
  },
  backBtn: {
    width: '34px', height: '34px', borderRadius: '9px',
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
    color: 'rgba(255,255,255,0.6)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  headerInfo: { display: 'flex', alignItems: 'center', gap: '10px', flex: 1 },
  headerAvatar: {
    width: '36px', height: '36px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '14px', fontWeight: '800', color: '#fff', flexShrink: 0,
  },
  headerTitle: { fontSize: '14px', fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: '10px', color: 'rgba(255,255,255,0.35)', marginTop: '1px' },
  secureBadge: {
    display: 'flex', alignItems: 'center', gap: '4px',
    background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)',
    color: '#22c55e', fontSize: '10px', fontWeight: '700',
    padding: '4px 8px', borderRadius: '20px',
  },
  matchBanner: {
    display: 'flex', alignItems: 'center', gap: '8px',
    background: 'rgba(37,99,235,0.08)', borderBottom: '1px solid rgba(37,99,235,0.15)',
    padding: '10px 20px', fontSize: '11px', color: 'rgba(255,255,255,0.4)',
    flexShrink: 0,
  },
  messagesWrap: { flex: 1, overflowY: 'auto', padding: '16px 20px' },
  messagesList: { display: 'flex', flexDirection: 'column', gap: '8px' },
  dateSeparator: {
    textAlign: 'center', fontSize: '10px', color: 'rgba(255,255,255,0.2)',
    fontWeight: '600', letterSpacing: '1px', textTransform: 'uppercase',
    margin: '8px 0', position: 'relative',
  },
  msgWrap: { display: 'flex', alignItems: 'flex-end', gap: '8px' },
  msgAvatar: {
    width: '28px', height: '28px', borderRadius: '50%',
    background: 'rgba(255,255,255,0.1)', display: 'flex',
    alignItems: 'center', justifyContent: 'center',
    fontSize: '11px', fontWeight: '700', color: 'rgba(255,255,255,0.5)',
    flexShrink: 0,
  },
  myAvatar: {
    width: '28px', height: '28px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '11px', fontWeight: '700', color: '#fff', flexShrink: 0,
  },
  msgBubble: {
    maxWidth: '72%', padding: '10px 14px', borderRadius: '14px',
  },
  myBubble: {
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    borderBottomRightRadius: '4px',
  },
  theirBubble: {
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderBottomLeftRadius: '4px',
  },
  msgText: { fontSize: '14px', color: '#fff', lineHeight: '1.5' },
  msgTime: { fontSize: '10px', marginTop: '4px' },
  loadingWrap: { textAlign: 'center', padding: '40px 0' },
  loadingText: { fontSize: '13px', color: 'rgba(255,255,255,0.3)' },
  emptyWrap: { textAlign: 'center', padding: '60px 20px' },
  emptyIcon: { marginBottom: '14px' },
  emptyTitle: {
    fontSize: '16px', fontWeight: '700',
    color: 'rgba(255,255,255,0.4)', marginBottom: '8px',
  },
  emptyDesc: { fontSize: '13px', color: 'rgba(255,255,255,0.25)', lineHeight: '1.6' },
  inputWrap: {
    background: '#080810', padding: '12px 20px 16px',
    borderTop: '1px solid rgba(255,255,255,0.07)', flexShrink: 0,
  },
  inputForm: { display: 'flex', gap: '10px', alignItems: 'center' },
  input: {
    flex: 1, padding: '12px 16px', borderRadius: '12px',
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
    color: '#fff', fontSize: '14px',
  },
  sendBtn: {
    width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 3px 12px rgba(37,99,235,0.4)',
  },
  inputHint: {
    fontSize: '10px', color: 'rgba(255,255,255,0.2)',
    textAlign: 'center', marginTop: '8px', letterSpacing: '0.3px',
  },
};
