import React, { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const Icons = {
  dashboard: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>,
  employees: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  departments: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  attendance: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M9 16l2 2 4-4"/></svg>,
  leaves: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
  logout: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [pendingLeaves, setPendingLeaves] = useState(0);
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  const isEmployee = user?.role === 'Employee';
  const isAdmin = user?.role === 'Admin' || user?.role === 'HR';

  // Fetch pending leave count every 30 seconds for Admin/HR
  useEffect(() => {
    if (!isAdmin) return;
    const fetchPending = () => {
      api.get('/leaves', { params: { status: 'Pending', limit: 1 } })
        .then(r => setPendingLeaves(r.data.total || 0))
        .catch(() => {});
    };
    fetchPending();
    const interval = setInterval(fetchPending, 30000);
    return () => clearInterval(interval);
  }, [isAdmin]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const adminNavItems = [
    { to: '/dashboard', icon: Icons.dashboard, label: 'Dashboard' },
    { to: '/employees', icon: Icons.employees, label: 'Employees' },
    { to: '/departments', icon: Icons.departments, label: 'Departments' },
    { to: '/attendance', icon: Icons.attendance, label: 'Attendance' },
    { to: '/leaves', icon: Icons.leaves, label: 'Leave Requests', badge: pendingLeaves },
  ];

  const employeeNavItems = [
    { to: '/dashboard', icon: Icons.dashboard, label: 'Dashboard' },
    { to: '/attendance', icon: Icons.attendance, label: 'My Attendance' },
    { to: '/leaves', icon: Icons.leaves, label: 'My Leaves' },
  ];

  const navItems = isEmployee ? employeeNavItems : adminNavItems;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>Employ<span>Sync</span></h1>
          <div className="sidebar-logo-sub">Management System</div>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section">Main</div>
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              {item.icon}
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge > 0 && (
                <span style={{
                  background: '#ef4444',
                  color: '#fff',
                  fontSize: '10px',
                  fontWeight: 700,
                  padding: '2px 6px',
                  borderRadius: '100px',
                  minWidth: '18px',
                  textAlign: 'center',
                  lineHeight: '14px',
                  animation: 'pulse 2s ease-in-out infinite',
                }}>
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            padding: '3px 10px', borderRadius: '100px', marginBottom: '8px',
            fontSize: '11px', fontWeight: 700,
            background: isAdmin ? 'rgba(96,165,250,0.15)' : 'rgba(34,211,164,0.15)',
            color: isAdmin ? '#60a5fa' : '#22d3a4',
          }}>
            {isAdmin ? '🛡️ ' + user?.role : '👤 Employee'}
          </div>

          <div className="user-chip" style={{ marginBottom: '8px' }}>
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
          </div>
          <button className="nav-item" onClick={handleLogout} style={{ width: '100%', color: '#f87171' }}>
            {Icons.logout} Sign out
          </button>
        </div>
      </aside>
      <div className="main-content">
        <Outlet />
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
}
