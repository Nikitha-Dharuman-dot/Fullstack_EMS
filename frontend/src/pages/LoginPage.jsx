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
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Inter, sans-serif',
      position: 'relative',
      overflow: 'hidden',
      background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 50%, #0ea5e9 100%)',
    }}>

      {/* Animated background blobs */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '-10%', left: '-5%', width: '500px', height: '500px', borderRadius: '50%', background: 'rgba(255,255,255,0.06)', animation: 'float1 8s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '-15%', right: '-5%', width: '600px', height: '600px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', animation: 'float2 10s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', top: '40%', left: '30%', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(255,255,255,0.04)', animation: 'float3 7s ease-in-out infinite' }} />
      </div>

      {/* Office SVG scene at bottom */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 0, opacity: 0.18 }}>
        <svg viewBox="0 0 1440 320" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style={{ width: '100%', display: 'block' }}>
          {/* Buildings skyline */}
          <rect x="0" y="120" width="1440" height="200" fill="white"/>
          {/* Building 1 */}
          <rect x="30" y="60" width="80" height="260" fill="white"/>
          <rect x="40" y="75" width="15" height="20" fill="#2563eb"/>
          <rect x="63" y="75" width="15" height="20" fill="#2563eb"/>
          <rect x="86" y="75" width="15" height="20" fill="#2563eb"/>
          <rect x="40" y="105" width="15" height="20" fill="#2563eb"/>
          <rect x="63" y="105" width="15" height="20" fill="#2563eb"/>
          <rect x="86" y="105" width="15" height="20" fill="#2563eb"/>
          <rect x="40" y="135" width="15" height="20" fill="#2563eb"/>
          <rect x="63" y="135" width="15" height="20" fill="#2563eb"/>
          <rect x="86" y="135" width="15" height="20" fill="#2563eb"/>
          {/* Building 2 - tall */}
          <rect x="130" y="20" width="60" height="300" fill="white"/>
          <rect x="138" y="35" width="12" height="15" fill="#93c5fd"/>
          <rect x="158" y="35" width="12" height="15" fill="#93c5fd"/>
          <rect x="138" y="60" width="12" height="15" fill="#93c5fd"/>
          <rect x="158" y="60" width="12" height="15" fill="#93c5fd"/>
          <rect x="138" y="85" width="12" height="15" fill="#93c5fd"/>
          <rect x="158" y="85" width="12" height="15" fill="#93c5fd"/>
          <rect x="138" y="110" width="12" height="15" fill="#93c5fd"/>
          <rect x="158" y="110" width="12" height="15" fill="#93c5fd"/>
          {/* Building 3 */}
          <rect x="210" y="80" width="100" height="240" fill="white"/>
          <rect x="220" y="95" width="18" height="22" fill="#bfdbfe"/>
          <rect x="248" y="95" width="18" height="22" fill="#bfdbfe"/>
          <rect x="276" y="95" width="18" height="22" fill="#bfdbfe"/>
          <rect x="220" y="130" width="18" height="22" fill="#bfdbfe"/>
          <rect x="248" y="130" width="18" height="22" fill="#bfdbfe"/>
          <rect x="276" y="130" width="18" height="22" fill="#bfdbfe"/>
          {/* Building 4 - right side */}
          <rect x="1200" y="50" width="90" height="270" fill="white"/>
          <rect x="1210" y="65" width="16" height="20" fill="#93c5fd"/>
          <rect x="1234" y="65" width="16" height="20" fill="#93c5fd"/>
          <rect x="1258" y="65" width="16" height="20" fill="#93c5fd"/>
          <rect x="1210" y="95" width="16" height="20" fill="#93c5fd"/>
          <rect x="1234" y="95" width="16" height="20" fill="#93c5fd"/>
          <rect x="1258" y="95" width="16" height="20" fill="#93c5fd"/>
          {/* Building 5 */}
          <rect x="1310" y="90" width="70" height="230" fill="white"/>
          <rect x="1320" y="105" width="14" height="18" fill="#bfdbfe"/>
          <rect x="1342" y="105" width="14" height="18" fill="#bfdbfe"/>
          <rect x="1364" y="105" width="14" height="18" fill="#bfdbfe"/>
          {/* Building 6 */}
          <rect x="1390" y="70" width="60" height="250" fill="white"/>
          {/* Ground */}
          <rect x="0" y="280" width="1440" height="40" fill="white"/>
          {/* Trees */}
          <rect x="340" y="240" width="8" height="40" fill="white"/>
          <circle cx="344" cy="230" r="18" fill="white"/>
          <rect x="380" y="250" width="8" height="30" fill="white"/>
          <circle cx="384" cy="242" r="14" fill="white"/>
          {/* People silhouettes */}
          <circle cx="500" cy="265" r="8" fill="white"/>
          <rect x="494" y="274" width="12" height="20" rx="3" fill="white"/>
          <circle cx="540" cy="260" r="8" fill="white"/>
          <rect x="534" y="269" width="12" height="20" rx="3" fill="white"/>
        </svg>
      </div>

      {/* Floating stats cards */}
      <div style={{ position: 'absolute', top: '12%', left: '5%', zIndex: 1, animation: 'float1 6s ease-in-out infinite' }}>
        <div style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '14px', padding: '14px 18px', color: '#fff', minWidth: '130px' }}>
          <div style={{ fontSize: '11px', opacity: 0.75, marginBottom: '4px' }}>Total Employees</div>
          <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>248</div>
          <div style={{ fontSize: '11px', color: '#86efac', marginTop: '2px' }}>↑ 12% this month</div>
        </div>
      </div>

      <div style={{ position: 'absolute', top: '18%', right: '5%', zIndex: 1, animation: 'float2 7s ease-in-out infinite' }}>
        <div style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '14px', padding: '14px 18px', color: '#fff', minWidth: '130px' }}>
          <div style={{ fontSize: '11px', opacity: 0.75, marginBottom: '4px' }}>Present Today</div>
          <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>210</div>
          <div style={{ fontSize: '11px', color: '#86efac', marginTop: '2px' }}>↑ 95% attendance</div>
        </div>
      </div>

      <div style={{ position: 'absolute', bottom: '22%', left: '4%', zIndex: 1, animation: 'float3 8s ease-in-out infinite' }}>
        <div style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '14px', padding: '14px 18px', color: '#fff', minWidth: '130px' }}>
          <div style={{ fontSize: '11px', opacity: 0.75, marginBottom: '4px' }}>Leave Requests</div>
          <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>8</div>
          <div style={{ fontSize: '11px', color: '#fca5a5', marginTop: '2px' }}>3 pending review</div>
        </div>
      </div>

      <div style={{ position: 'absolute', bottom: '28%', right: '4%', zIndex: 1, animation: 'float1 9s ease-in-out infinite' }}>
        <div style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '14px', padding: '14px 18px', color: '#fff', minWidth: '130px' }}>
          <div style={{ fontSize: '11px', opacity: 0.75, marginBottom: '4px' }}>Departments</div>
          <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>6</div>
          <div style={{ fontSize: '11px', color: '#86efac', marginTop: '2px' }}>All active</div>
        </div>
      </div>

      {/* Login Card */}
      <div style={{
        position: 'relative', zIndex: 2,
        width: '100%', maxWidth: '420px',
        margin: '20px',
        background: 'rgba(255,255,255,0.95)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        padding: '40px 36px',
        boxShadow: '0 25px 60px rgba(0,0,0,0.25), 0 0 0 1px rgba(255,255,255,0.3)',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '16px',
            background: 'linear-gradient(135deg, #2563eb, #0ea5e9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 14px',
            boxShadow: '0 8px 20px rgba(37,99,235,0.35)',
          }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" width="26" height="26">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '22px', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
            Employ<span style={{ color: '#2563eb' }}>Sync</span>
          </h1>
          <p style={{ color: '#64748b', fontSize: '13px' }}>Employee Management System</p>
        </div>

        <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '18px', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
          Welcome back! 👋
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '24px' }}>
          Please sign in to your account
        </p>

        {error && (
          <div style={{ padding: '11px 14px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '10px', fontSize: '13px', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Email Address</label>
            <div style={{ position: 'relative' }}>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" required
                style={{ width: '100%', padding: '11px 12px 11px 38px', border: '1.5px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', color: '#0f172a', outline: 'none', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box', background: '#f8fafc', transition: 'all 0.15s' }}
                onFocus={e => { e.target.style.borderColor = '#2563eb'; e.target.style.background = '#fff'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)'; }}
                onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.background = '#f8fafc'; e.target.style.boxShadow = 'none'; }}
              />
              <svg style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
              </svg>
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required
                style={{ width: '100%', padding: '11px 40px 11px 38px', border: '1.5px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', color: '#0f172a', outline: 'none', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box', background: '#f8fafc', transition: 'all 0.15s' }}
                onFocus={e => { e.target.style.borderColor = '#2563eb'; e.target.style.background = '#fff'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)'; }}
                onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.background = '#f8fafc'; e.target.style.boxShadow = 'none'; }}
              />
              <svg style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <button type="button" onClick={() => setShowPassword(s => !s)}
                style={{ position: 'absolute', right: '11px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center' }}>
                {showPassword
                  ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                }
              </button>
            </div>
          </div>

          <div style={{ textAlign: 'right', marginBottom: '22px' }}>
            <button type="button" onClick={() => navigate('/forgot-password')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2563eb', fontSize: '12.5px', fontWeight: 600 }}>
              Forgot password?
            </button>
          </div>

          <button type="submit" disabled={loading}
            style={{
              width: '100%', padding: '12px',
              background: loading ? '#93c5fd' : 'linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)',
              color: '#fff', border: 'none', borderRadius: '10px',
              fontSize: '14px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'Inter, sans-serif',
              boxShadow: '0 4px 15px rgba(37,99,235,0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { if (!loading) e.target.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { e.target.style.transform = 'translateY(0)'; }}
          >
            {loading ? (
              <>
                <span style={{ width: '15px', height: '15px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                Signing in...
              </>
            ) : (
              <>
                Sign In
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </>
            )}
          </button>
        </form>

        <p style={{ textAlign: 'center', color: '#cbd5e1', fontSize: '11.5px', marginTop: '24px' }}>
          © 2026 EmploySync · All rights reserved
        </p>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700;800&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes float1 { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-18px); } }
        @keyframes float2 { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-12px); } }
        @keyframes float3 { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-22px); } }
      `}</style>
    </div>
  );
}
