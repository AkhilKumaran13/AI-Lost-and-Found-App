import { useState } from 'react';
import { Link } from 'react-router-dom';
import { loginUser } from '../api/api';
import toast from 'react-hot-toast';

export default function Login() {
  const [role, setRole] = useState('Student');
  const [form, setForm] = useState({ college_email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('🔵 Login submitted:', form); // debug log
    setLoading(true);
    try {
      const res = await loginUser(form);
      console.log('✅ Login success:', res.data); // debug log
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('role', role);
      toast.success('Welcome back!');
      window.location.href = '/dashboard';
    } catch (err) {
      console.log('❌ Login error:', err); // debug log
      toast.error(err.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>

        {/* Logo */}
        <div style={s.logoWrap}>
          <div style={s.logoIcon}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
              stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="7"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
          </div>
          <div style={s.logoText}>FOUND</div>
          <div style={s.logoSub}>CAMPUS LOST & FOUND SYSTEM</div>
        </div>

        {/* Role Tabs — type="button" prevents form submit */}
        <div style={s.roleTabs}>
          {['Student', 'Staff', 'Faculty'].map(r => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              style={role === r ? s.roleActive : s.roleInactive}>
              {r}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={s.form}>
          <div style={s.fieldWrap}>
            <div style={s.fieldLabel}>CAMPUS EMAIL</div>
            <input
              style={s.input}
              type="email"
              placeholder="you@campus.edu"
              value={form.college_email}
              onChange={e => setForm({...form, college_email: e.target.value})}
              required
            />
          </div>

          <div style={s.fieldWrap}>
            <div style={s.fieldLabel}>PASSWORD</div>
            <input
              style={s.input}
              type="password"
              placeholder="••••••••••"
              value={form.password}
              onChange={e => setForm({...form, password: e.target.value})}
              required
            />
          </div>

          <button
            type="submit"
            style={{...s.btn, opacity: loading ? 0.7 : 1}}
            disabled={loading}>
            {loading ? 'SIGNING IN...' : 'SIGN IN'}
          </button>
        </form>

        <p style={s.registerText}>
          New to campus?{' '}
          <Link to="/register" style={s.link}>Create Account</Link>
        </p>
      </div>
    </div>
  );
}

const s = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(160deg, #080810 0%, #0a1628 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '16px',
  },
  card: {
    width: '100%', maxWidth: '400px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '20px', padding: '32px 24px',
    backdropFilter: 'blur(20px)',
  },
  logoWrap: { textAlign: 'center', marginBottom: '24px' },
  logoIcon: {
    width: '52px', height: '52px', borderRadius: '16px',
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 12px', boxShadow: '0 8px 32px rgba(37,99,235,0.45)',
  },
  logoText: {
    fontSize: '24px', fontWeight: '900',
    color: '#fff', letterSpacing: '8px',
  },
  logoSub: {
    fontSize: '9px', color: 'rgba(255,255,255,0.25)',
    letterSpacing: '2px', marginTop: '4px',
  },
  roleTabs: { display: 'flex', gap: '6px', marginBottom: '20px' },
  roleActive: {
    flex: 1, padding: '8px 4px', borderRadius: '8px',
    fontSize: '11px', fontWeight: '700',
    background: 'rgba(37,99,235,0.2)',
    border: '1px solid #2563eb', color: '#60a5fa',
    cursor: 'pointer',
  },
  roleInactive: {
    flex: 1, padding: '8px 4px', borderRadius: '8px',
    fontSize: '11px', fontWeight: '700',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    color: 'rgba(255,255,255,0.3)',
    cursor: 'pointer',
  },
  form: { display: 'flex', flexDirection: 'column', gap: '14px' },
  fieldWrap: {},
  fieldLabel: {
    fontSize: '10px', fontWeight: '700', color: '#60a5fa',
    letterSpacing: '1px', marginBottom: '6px',
  },
  input: {
    width: '100%', padding: '13px 14px', borderRadius: '10px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: '#fff', fontSize: '16px', boxSizing: 'border-box',
    outline: 'none',
  },
  btn: {
    width: '100%', padding: '14px', borderRadius: '10px', marginTop: '8px',
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    color: '#fff', fontSize: '13px', fontWeight: '800', letterSpacing: '2px',
    boxShadow: '0 4px 20px rgba(37,99,235,0.5)',
    border: 'none', cursor: 'pointer',
  },
  registerText: {
    textAlign: 'center', marginTop: '20px',
    fontSize: '13px', color: 'rgba(255,255,255,0.25)',
  },
  link: { color: '#60a5fa', fontWeight: '700' },
};