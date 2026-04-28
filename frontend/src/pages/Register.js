import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUser } from '../api/api';

function Register() {
  const navigate = useNavigate();
  const [role, setRole] = useState('student');
  const [formData, setFormData] = useState({
    full_name: '',
    college_email: '',
    student_id: '',
    phone: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await registerUser(formData);
      alert('Account created successfully! Please login.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const s = {
    container: {
      minHeight: '100vh',
      background: '#0d0d1a',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '20px',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    },
    card: {
      background: 'rgba(20, 20, 35, 0.8)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '16px',
      padding: '40px',
      width: '100%',
      maxWidth: '420px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
    },
    icon: {
      width: '56px',
      height: '56px',
      background: '#2563eb',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 20px',
      fontSize: '28px',
    },
    title: {
      color: '#fff',
      fontSize: '28px',
      fontWeight: '700',
      textAlign: 'center',
      marginBottom: '8px',
    },
    subtitle: {
      color: '#94a3b8',
      textAlign: 'center',
      marginBottom: '30px',
      fontSize: '14px',
    },
    roleSelector: {
      display: 'flex',
      gap: '8px',
      marginBottom: '24px',
    },
    roleBtn: (active) => ({
      flex: 1,
      padding: '10px',
      background: active ? '#2563eb' : 'rgba(255, 255, 255, 0.05)',
      color: active ? '#fff' : '#94a3b8',
      border: active ? '1px solid #2563eb' : '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      transition: 'all 0.2s',
    }),
    label: {
      display: 'block',
      color: '#60a5fa',
      fontSize: '12px',
      fontWeight: '600',
      marginBottom: '8px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    },
    input: {
      width: '100%',
      padding: '12px 16px',
      background: 'rgba(255, 255, 255, 0.05)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '8px',
      color: '#fff',
      fontSize: '15px',
      marginBottom: '20px',
      outline: 'none',
      transition: 'all 0.2s',
      boxSizing: 'border-box',
    },
    button: {
      width: '100%',
      padding: '14px',
      background: '#2563eb',
      color: '#fff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: loading ? 'not-allowed' : 'pointer',
      marginTop: '10px',
      opacity: loading ? 0.7 : 1,
      transition: 'all 0.2s',
    },
    error: {
      background: 'rgba(239, 68, 68, 0.1)',
      border: '1px solid rgba(239, 68, 68, 0.3)',
      borderRadius: '8px',
      padding: '12px',
      color: '#ef4444',
      fontSize: '14px',
      marginBottom: '20px',
      textAlign: 'center',
    },
    footer: {
      textAlign: 'center',
      marginTop: '24px',
      color: '#94a3b8',
      fontSize: '14px',
    },
    link: {
      color: '#60a5fa',
      textDecoration: 'none',
      fontWeight: '600',
      cursor: 'pointer',
    },
  };

  return (
    <div style={s.container}>
      <div style={s.card}>
        <div style={s.icon}>🔍</div>
        <h1 style={s.title}>Create Account</h1>
        <p style={s.subtitle}>Join your campus network</p>

        <div style={s.roleSelector}>
          <button
            style={s.roleBtn(role === 'student')}
            onClick={() => setRole('student')}
          >
            Student
          </button>
          <button
            style={s.roleBtn(role === 'staff')}
            onClick={() => setRole('staff')}
          >
            Staff
          </button>
          <button
            style={s.roleBtn(role === 'faculty')}
            onClick={() => setRole('faculty')}
          >
            Faculty
          </button>
        </div>

        {error && <div style={s.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <label style={s.label}>Full Name</label>
          <input
            type="text"
            name="full_name"
            placeholder="John Doe"
            value={formData.full_name}
            onChange={handleChange}
            style={s.input}
            required
          />

          <label style={s.label}>Campus Email</label>
          <input
            type="email"
            name="college_email"
            placeholder="john.doe@campus.edu"
            value={formData.college_email}
            onChange={handleChange}
            style={s.input}
            required
          />

          <label style={s.label}>Student ID</label>
          <input
            type="text"
            name="student_id"
            placeholder="2024CS001"
            value={formData.student_id}
            onChange={handleChange}
            style={s.input}
            required
          />

          <label style={s.label}>Phone Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="+1 234 567 8900"
            value={formData.phone}
            onChange={handleChange}
            style={s.input}
          />

          <label style={s.label}>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Min 8 characters"
            value={formData.password}
            onChange={handleChange}
            style={s.input}
            required
            minLength={8}
          />

          <button type="submit" style={s.button} disabled={loading}>
            {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
          </button>
        </form>

        <div style={s.footer}>
          Already have an account?{' '}
          <span style={s.link} onClick={() => navigate('/login')}>
            Sign In
          </span>
        </div>
      </div>
    </div>
  );
}

export default Register;
