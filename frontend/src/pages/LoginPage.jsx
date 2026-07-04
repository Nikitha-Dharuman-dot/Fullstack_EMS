import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: '#f0f4f8',
      fontFamily: 'Inter, sans-serif',
    }}>
      {/* Left Panel — Branding */}
      <div style={{
        flex: 1,
        background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 60%, #1d4ed8 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Background pattern circles */}
        <div style={{ position: 'absolute', top: '-80px', left: '-80px', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', bottom: '-60px', right: '-60px', width: '250px', height: '250px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', top: '40%', right: '-40px', width: '180px', height: '180px', borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />

        {/* Illustration */}
        <div style={{ marginBottom: '40px', position: 'relative', zIndex: 1 }}>
          <svg width="220" height="200" viewBox="0 0 220 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Building */}
            <rect x="30" y="60" width="160" height="130" rx="8" fill="rgba(255,255,255,0.12)" />
            <rect x="30" y="60" width="160" height="130" rx="8" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
            {/* Windows row 1 */}
            <rect x="50" y="80" width="28" height="22" rx="4" fill="rgba(255,255,255,0.2)" />
            <rect x="96" y="80" width="28" height="22" rx="4" fill="rgba(255,255,255,0.2)" />
            <rect x="142" y="80" width="28" height="22" rx="4" fill="rgba(96,165,250,0.4)" />
            {/* Windows row 2 */}
            <rect x="50" y="114" width="28" height="22" rx="4" fill="rgba(96,165,250,0.4)" />
            <rect x="96" y="114" width="28" height="22" rx="4" fill="rgba(255,255,255,0.2)" />
            <rect x="142" y="114" width="28" height="22" rx="4" fill="rgba(255,255,255,0.2)" />
            {/* Door */}
            <rect x="88" y="148" width="44" height="42" rx="4" fill="rgba(255,255,255,0.15)" />
            <circle cx="126" cy="170" r="3" fill="rgba(255,255,255,0.5)" />
            {/* Roof triangle */}
            <polygon points="20,65 110,20 200,65" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
            {/* Flag */}
            <line x1="110" y1="20" x2="110" y2="5" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
            <polygon points="110,5 126,11 110,17" fill="rgba(96,165,250,0.8)" />
            {/* People */}
            {/* Person 1 */}
            <circle cx="68" cy="168" r="8" fill="rgba(255,255,255,0.3)" />
            <rect x="61" y="177" width="14" height="13" rx="3" fill="rgba(255,255,255,0.2)" />
            {/* Person 2 */}
            <circle cx="152" cy="165" r="8" fill="rgba(255,255,255,0.3)" />
            <rect x="145" y="174" width="14" height="13" rx="3" fill="rgba(255,255,255,0.2)" />
            {/* Chart bar (floating) */}
            <rect x="168" y="30" width="10" height="30" rx="3" fill="rgba(96,165,250,0.6)" />
            <rect x="181" y="20" width="10" height="40" rx="3" fill="rgba(255,255,255,0.4)" />
            <rect x="194" y="38" width="10" height="22" rx="3" fill="rgba(96,165,250,0.5)" />
            {/* Briefcase (floating) */}
            <rect x="10" y="100" width="22" height="18" rx="3" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
            <path d="M14 100 V97 Q14 94 17 94 H25 Q28 94 28 97 V100" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none" />
            <line x1="10" y1="109" x2="32" y2="109" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
          </svg>
        </div>

        {/* Text content */}
        <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <h1 style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontSize: '32px', fontWeight: 800,
            color: '#ffffff', marginBottom: '12px',
            letterSpacing: '-0.5px',
          }}>
            Employ<span style={{ color: '#60a5fa' }}>Sync</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '15px', lineHeight: '1.6', maxWidth: '280px' }}>
            Manage your workforce smarter. Track attendance, leaves, and performance all in one place.
          </p>
        </div>

        {/* Stats row */}
        <div style={{
          display: 'flex', gap: '24px', marginTop: '48px',
          position: 'relative', zIndex: 1,
        }}>
          {[['👥', 'Employees', 'Managed'], ['📅', 'Attendance', 'Tracked'], ['📋', 'Leaves', 'Approved']].map(([icon, label, sub]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '22px', marginBottom: '4px' }}>{icon}</div>
              <div style={{ color: '#fff', fontSize: '12px', fontWeight: 700 }}>{label}</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px' }}>{sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div style={{
        width: '460px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 40px',
        background: '#ffffff',
        boxShadow: '-4px 0 24px rgba(0,0,0,0.06)',
      }}>
        {/* Logo mark */}
        <div style={{
          width: '48px', height: '48px', borderRadius: '12px',
          background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: '24px', boxShadow: '0 4px 12px rgba(37,99,235,0.3)',
        }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" width="22" height="22">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>

        <h2 style={{
          fontFamily: 'Space Grotesk, sans-serif',
          fontSize: '24px', fontWeight: 700,
          color: '#0f172a', marginBottom: '6px',
        }}>Welcome back!</h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '32px' }}>
          Sign in to your account to continue
        </p>

        {error && (
          <div style={{
            width: '100%', padding: '12px 16px',
            background: 'rgba(220,38,38,0.06)', color: '#dc2626',
            border: '1px solid rgba(220,38,38,0.2)',
            borderRadius: '8px', fontSize: '13px', marginBottom: '20px',
            display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ width: '100%' }}>
          {/* Email */}
          <div style={{ marginBottom: '18px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                style={{
                  width: '100%', padding: '10px 12px 10px 38px',
                  border: '1.5px solid #e2e8f0', borderRadius: '8px',
                  fontSize: '14px', color: '#0f172a', outline: 'none',
                  fontFamily: 'Inter, sans-serif',
                  transition: 'border-color 0.15s, box-shadow 0.15s',
                  boxSizing: 'border-box',
                }}
                onFocus={e => { e.target.style.borderColor = '#2563eb'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)'; }}
                onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; }}
              />
              <svg style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
              </svg>
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                style={{
                  width: '100%', padding: '10px 40px 10px 38px',
                  border: '1.5px solid #e2e8f0', borderRadius: '8px',
                  fontSize: '14px', color: '#0f172a', outline: 'none',
                  fontFamily: 'Inter, sans-serif',
                  transition: 'border-color 0.15s, box-shadow 0.15s',
                  boxSizing: 'border-box',
                }}
                onFocus={e => { e.target.style.borderColor = '#2563eb'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)'; }}
                onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; }}
              />
              <svg style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <button type="button" onClick={() => setShowPassword(s => !s)}
                style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center', padding: '2px' }}>
                {showPassword ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                )}
              </button>
            </div>
          </div>

          {/* Forgot password */}
          <div style={{ textAlign: 'right', marginBottom: '24px' }}>
            <button type="button" onClick={() => navigate('/forgot-password')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2563eb', fontSize: '13px', fontWeight: 500 }}>
              Forgot password?
            </button>
          </div>

          {/* Submit */}
          <button type="submit" disabled={loading}
            style={{
              width: '100%', padding: '11px',
              background: loading ? '#93c5fd' : 'linear-gradient(135deg, #2563eb, #1d4ed8)',
              color: '#fff', border: 'none', borderRadius: '8px',
              fontSize: '14px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'Inter, sans-serif',
              boxShadow: '0 4px 12px rgba(37,99,235,0.3)',
              transition: 'all 0.15s',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}>
            {loading ? (
              <>
                <span style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                Signing in...
              </>
            ) : 'Sign In'}
          </button>
        </form>

        {/* Footer */}
        <p style={{ marginTop: '32px', color: '#94a3b8', fontSize: '12px', textAlign: 'center' }}>
          © 2026 EmploySync. All rights reserved.
        </p>

        <style>{`
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    </div>
  );
}
