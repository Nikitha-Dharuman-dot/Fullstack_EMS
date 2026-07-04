import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const EyeIcon = ({ open }) => open ? (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
) : (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="48" height="48">
    <circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>
  </svg>
);

function PasswordInput({ value, onChange, placeholder, id }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <input
        id={id}
        className="form-input"
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{ paddingRight: '40px' }}
      />
      <button
        type="button"
        onClick={() => setShow(s => !s)}
        style={{
          position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
          background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
          display: 'flex', alignItems: 'center', padding: '2px',
        }}
        tabIndex={-1}
      >
        <EyeIcon open={show} />
      </button>
    </div>
  );
}

function StrengthBar({ password }) {
  if (!password) return null;
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['', '#f56565', '#f6ad55', '#6c8ef5', '#22d3a4'];

  return (
    <div style={{ marginTop: '8px' }}>
      <div style={{ display: 'flex', gap: '4px', marginBottom: '5px' }}>
        {[1, 2, 3, 4].map(i => (
          <div key={i} style={{
            flex: 1, height: '3px', borderRadius: '2px',
            background: i <= score ? colors[score] : 'var(--border)',
            transition: 'background 0.2s',
          }} />
        ))}
      </div>
      <div style={{ fontSize: '11.5px', color: colors[score] || 'var(--text-muted)' }}>
        {score > 0 && `${labels[score]} password`}
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', oldPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [apiError, setApiError] = useState('');

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email address';
    if (!form.oldPassword) errs.oldPassword = 'Current password is required';
    if (!form.newPassword) errs.newPassword = 'New password is required';
    else if (form.newPassword.length < 8) errs.newPassword = 'At least 8 characters required';
    else if (form.newPassword === form.oldPassword) errs.newPassword = 'New password must differ from current password';
    if (!form.confirmPassword) errs.confirmPassword = 'Please confirm your new password';
    else if (form.confirmPassword !== form.newPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleReset = async () => {
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    setStatus('loading');
    setApiError('');
    try {
      await api.post('/auth/reset-password', {
        email: form.email,
        oldPassword: form.oldPassword,
        newPassword: form.newPassword,
      });
      setStatus('success');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Reset failed. Please check your credentials.');
      setStatus('error');
    }
  };

  const handleClear = () => {
    setForm({ email: '', oldPassword: '', newPassword: '', confirmPassword: '' });
    setErrors({});
    setApiError('');
    setStatus('idle');
  };

  if (status === 'success') {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <div style={{ textAlign: 'center', padding: '12px 0 24px' }}>
            <div style={{ color: 'var(--accent)', marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
              <CheckIcon />
            </div>
            <h2 style={styles.cardTitle}>Password Reset Successfully</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', marginTop: '8px', lineHeight: '1.6' }}>
              Your password has been updated. You can now sign in with your new password.
            </p>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/login')}
              style={{ marginTop: '24px', width: '100%', justifyContent: 'center', padding: '10px' }}
            >
              Back to Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: '28px' }}>
        <h1 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '26px', fontWeight: 700, color: 'var(--text)' }}>
          Employ<span style={{ color: 'var(--primary)' }}>Sync</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>Employee Management System</p>
      </div>

      <div style={styles.card}>
        {/* Header */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" width="16" height="16">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </div>
            <h2 style={styles.cardTitle}>Reset Password</h2>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: '1.5' }}>
            Verify your identity and set a new password below.
          </p>
        </div>

        {/* API Error */}
        {apiError && (
          <div className="alert alert-error" style={{ marginBottom: '20px' }}>
            {apiError}
          </div>
        )}

        {/* Section: Identity */}
        <div style={styles.section}>
          <div style={styles.sectionLabel}>Verify Identity</div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <div style={{ position: 'relative' }}>
              <input
                id="email"
                className="form-input"
                type="email"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="you@company.com"
                style={{ paddingLeft: '36px', ...(errors.email ? styles.inputError : {}) }}
              />
              <svg style={styles.inputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
                <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
              </svg>
            </div>
            {errors.email && <div className="text-danger">{errors.email}</div>}
          </div>

          {/* Old Password */}
          <div className="form-group">
            <label className="form-label" htmlFor="oldPassword">Current Password</label>
            <PasswordInput
              id="oldPassword"
              value={form.oldPassword}
              onChange={e => set('oldPassword', e.target.value)}
              placeholder="Enter your current password"
            />
            {errors.oldPassword && <div className="text-danger">{errors.oldPassword}</div>}
          </div>
        </div>

        <div style={styles.divider} />

        {/* Section: New Password */}
        <div style={styles.section}>
          <div style={styles.sectionLabel}>New Password</div>

          <div className="form-group">
            <label className="form-label" htmlFor="newPassword">New Password</label>
            <PasswordInput
              id="newPassword"
              value={form.newPassword}
              onChange={e => set('newPassword', e.target.value)}
              placeholder="Minimum 8 characters"
            />
            <StrengthBar password={form.newPassword} />
            {errors.newPassword && <div className="text-danger" style={{ marginTop: '4px' }}>{errors.newPassword}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="confirmPassword">Confirm New Password</label>
            <PasswordInput
              id="confirmPassword"
              value={form.confirmPassword}
              onChange={e => set('confirmPassword', e.target.value)}
              placeholder="Re-enter new password"
            />
            {form.confirmPassword && form.confirmPassword === form.newPassword && (
              <div style={{ fontSize: '11.5px', color: 'var(--accent)', marginTop: '5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="12" height="12"><path d="m5 12 5 5L20 7"/></svg>
                Passwords match
              </div>
            )}
            {errors.confirmPassword && <div className="text-danger">{errors.confirmPassword}</div>}
          </div>
        </div>

        {/* Password rules */}
        <div style={styles.rules}>
          {[
            ['At least 8 characters', form.newPassword.length >= 8],
            ['One uppercase letter', /[A-Z]/.test(form.newPassword)],
            ['One number', /[0-9]/.test(form.newPassword)],
            ['One special character', /[^A-Za-z0-9]/.test(form.newPassword)],
          ].map(([rule, met]) => (
            <div key={rule} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: met ? 'var(--accent)' : 'var(--text-muted)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="12" height="12">
                {met ? <path d="m5 12 5 5L20 7"/> : <circle cx="12" cy="12" r="4"/>}
              </svg>
              {rule}
            </div>
          ))}
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
          <button
            className="btn btn-secondary"
            onClick={handleClear}
            style={{ flex: 1, justifyContent: 'center' }}
          >
            Clear
          </button>
          <button
            className="btn btn-primary"
            onClick={handleReset}
            disabled={status === 'loading'}
            style={{ flex: 2, justifyContent: 'center', padding: '10px' }}
          >
            {status === 'loading' ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                Resetting...
              </span>
            ) : 'Reset Password'}
          </button>
        </div>

        {/* Back link */}
        <div style={{ textAlign: 'center', marginTop: '18px' }}>
          <button
            onClick={() => navigate('/login')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '13px' }}
          >
            ← Back to Sign In
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--bg)',
    padding: '24px 20px',
  },
  card: {
    width: '100%',
    maxWidth: '440px',
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '14px',
    padding: '28px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
  },
  cardTitle: {
    fontFamily: 'Space Grotesk, sans-serif',
    fontSize: '18px',
    fontWeight: 700,
    color: 'var(--text)',
    margin: 0,
  },
  section: { marginBottom: '4px' },
  sectionLabel: {
    fontSize: '11px',
    fontWeight: 700,
    color: 'var(--text-dim)',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    marginBottom: '14px',
  },
  divider: { height: '1px', background: 'var(--border)', margin: '20px 0' },
  inputError: { borderColor: 'var(--danger)' },
  inputIcon: {
    position: 'absolute',
    left: '11px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)',
    pointerEvents: 'none',
  },
  rules: {
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    padding: '12px 14px',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '7px',
  },
};
