import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const EMPTY_FORM = {
  firstName: '', lastName: '', email: '', phone: '',
  department: '', designation: '', employmentType: 'Full-time',
  joiningDate: '', salary: '', status: 'Active', gender: '', skills: '',
};

function EmployeeModal({ open, onClose, onSave, departments, initial }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initial) setForm({ ...initial, skills: (initial.skills || []).join(', '), joiningDate: initial.joiningDate?.slice(0, 10) || '' });
    else setForm(EMPTY_FORM);
    setError('');
  }, [initial, open]);

  if (!open) return null;
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.firstName || !form.lastName || !form.email || !form.department || !form.designation || !form.salary || !form.joiningDate) {
      return setError('Please fill in all required fields');
    }
    setSaving(true);
    try {
      const payload = { ...form, skills: form.skills.split(',').map(s => s.trim()).filter(Boolean) };
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">{initial ? 'Edit Employee' : 'Add New Employee'}</div>
          <button className="btn btn-secondary btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-row">
            <div className="form-group"><label className="form-label">First Name *</label><input className="form-input" value={form.firstName} onChange={e => set('firstName', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Last Name *</label><input className="form-input" value={form.lastName} onChange={e => set('lastName', e.target.value)} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Email *</label><input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e => set('phone', e.target.value)} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Department *</label>
              <select className="form-select" value={form.department} onChange={e => set('department', e.target.value)}>
                <option value="">Select department</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Designation *</label><input className="form-input" value={form.designation} onChange={e => set('designation', e.target.value)} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Employment Type</label>
              <select className="form-select" value={form.employmentType} onChange={e => set('employmentType', e.target.value)}>
                {['Full-time', 'Part-time', 'Contract', 'Intern'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Gender</label>
              <select className="form-select" value={form.gender} onChange={e => set('gender', e.target.value)}>
                <option value="">Select gender</option>
                {['Male', 'Female', 'Other'].map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Joining Date *</label><input className="form-input" type="date" value={form.joiningDate} onChange={e => set('joiningDate', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Salary (₹) *</label><input className="form-input" type="number" value={form.salary} onChange={e => set('salary', e.target.value)} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                {['Active', 'Inactive', 'On Leave', 'Terminated'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Skills (comma-separated)</label><input className="form-input" value={form.skills} onChange={e => set('skills', e.target.value)} placeholder="React, Node.js, SQL" /></div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Employee'}</button>
        </div>
      </div>
    </div>
  );
}

// Undo Toast Component
function UndoToast({ employee, onUndo, onDismiss, secondsLeft }) {
  if (!employee) return null;
  const progress = (secondsLeft / 5) * 100;

  return (
    <div style={{
      position: 'fixed', bottom: '28px', left: '50%', transform: 'translateX(-50%)',
      zIndex: 9999, minWidth: '360px', maxWidth: '440px',
      background: '#1e2235', border: '1px solid #2e3348',
      borderRadius: '12px', overflow: 'hidden',
      boxShadow: '0 8px 32px rgba(0,0,0,0.45)',
      animation: 'slideUp 0.25s ease',
    }}>
      {/* Progress bar */}
      <div style={{ height: '3px', background: 'var(--border)' }}>
        <div style={{
          height: '100%', background: 'var(--danger)',
          width: `${progress}%`,
          transition: 'width 1s linear',
        }} />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px' }}>
        {/* Avatar */}
        <div style={{
          width: '36px', height: '36px', borderRadius: '50%',
          background: 'var(--danger-dim)', color: 'var(--danger)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '13px', fontWeight: 700, flexShrink: 0,
        }}>
          {employee.firstName?.[0]}{employee.lastName?.[0]}
        </div>

        {/* Message */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text)' }}>
            {employee.firstName} {employee.lastName} deleted
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '1px' }}>
            Undoing in {secondsLeft}s…
          </div>
        </div>

        {/* Undo button */}
        <button
          onClick={onUndo}
          style={{
            background: 'var(--primary)', color: '#fff',
            border: 'none', borderRadius: '7px',
            padding: '7px 16px', fontSize: '13px', fontWeight: 700,
            cursor: 'pointer', flexShrink: 0,
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => e.target.style.background = '#5a7df4'}
          onMouseLeave={e => e.target.style.background = 'var(--primary)'}
        >
          Undo
        </button>

        {/* Dismiss */}
        <button
          onClick={onDismiss}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-muted)', fontSize: '16px', padding: '2px 4px',
            lineHeight: 1, flexShrink: 0,
          }}
        >✕</button>
      </div>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateX(-50%) translateY(16px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default function EmployeesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editEmployee, setEditEmployee] = useState(null);

  // Undo state
  const [deletedEmployee, setDeletedEmployee] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(5);
  const deleteTimerRef = useRef(null);
  const countdownRef = useRef(null);

  const canEdit = user?.role === 'Admin' || user?.role === 'HR';

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, search, department: deptFilter, status: statusFilter };
      const { data } = await api.get('/employees', { params });
      setEmployees(data.employees);
      setTotal(data.total);
    } finally { setLoading(false); }
  }, [page, search, deptFilter, statusFilter]);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);
  useEffect(() => { api.get('/departments').then(r => setDepartments(r.data)); }, []);

  // Cleanup timers on unmount
  useEffect(() => () => {
    clearTimeout(deleteTimerRef.current);
    clearInterval(countdownRef.current);
  }, []);

  const handleSave = async (form) => {
    const payload = { ...form, departmentId: form.department };
    if (editEmployee) await api.put(`/employees/${editEmployee.id}`, payload);
    else await api.post('/employees', payload);
    fetchEmployees();
  }; 

  const handleDelete = (emp) => {
    // Remove from UI immediately
    setEmployees(prev => prev.filter(e => e.id !== emp.id));
    setTotal(prev => prev - 1);

    // Show undo toast
    setDeletedEmployee(emp);
    setSecondsLeft(5);

    // Countdown tick every second
    clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      setSecondsLeft(s => s - 1);
    }, 1000);

    // Actually delete after 5 seconds
    clearTimeout(deleteTimerRef.current);
    deleteTimerRef.current = setTimeout(async () => {
      clearInterval(countdownRef.current);
      setDeletedEmployee(null);
      try {
        await api.delete(`/employees/${emp.id}`);
      } catch {
        // If delete fails, restore
        fetchEmployees();
      }
    }, 5000);
  };

  const handleUndo = () => {
    // Cancel the pending delete
    clearTimeout(deleteTimerRef.current);
    clearInterval(countdownRef.current);
    setDeletedEmployee(null);
    // Restore employee in list
    fetchEmployees();
  };

  const handleDismiss = async () => {
    // Immediately execute delete and close toast
    clearTimeout(deleteTimerRef.current);
    clearInterval(countdownRef.current);
    const emp = deletedEmployee;
    setDeletedEmployee(null);
    try {
      await api.delete(`/employees/${emp.id}`);
    } catch {
      fetchEmployees();
    }
  };

  const openAdd = () => { setEditEmployee(null); setModalOpen(true); };
  const openEdit = (e, emp) => { e.stopPropagation(); setEditEmployee(emp); setModalOpen(true); };
  const pages = Math.ceil(total / 10);

  const statusBadge = (s) => ({ Active: 'badge-green', Inactive: 'badge-gray', 'On Leave': 'badge-yellow', Terminated: 'badge-red' }[s] || 'badge-gray');

  return (
    <div className="page-body">
      <div className="page-header">
        <div className="page-title">Employees <span style={{ color: 'var(--text-muted)', fontSize: '14px', fontWeight: 400 }}>({total})</span></div>
        {canEdit && <button className="btn btn-primary" onClick={openAdd}>+ Add Employee</button>}
      </div>

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="filters">
          <div className="search-bar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
            <input className="form-input" placeholder="Search name, email, ID..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <select className="form-select" style={{ width: '180px' }} value={deptFilter} onChange={e => { setDeptFilter(e.target.value); setPage(1); }}>
            <option value="">All Departments</option>
            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <select className="form-select" style={{ width: '150px' }} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            {['Active', 'Inactive', 'On Leave', 'Terminated'].map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? <div className="loading-center"><div className="spinner" /></div> : (
          <>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Employee</th><th>Department</th><th>Designation</th><th>Type</th><th>Salary</th><th>Status</th><th>Joined</th>{canEdit && <th>Actions</th>}</tr></thead>
                <tbody>
                  {employees.length === 0 ? (
                    <tr><td colSpan={8}><div className="empty-state"><div className="empty-state-icon">👤</div><div>No employees found</div></div></td></tr>
                  ) : employees.map(emp => (
                    <tr key={emp.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/employees/${emp.id}`)}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div className="avatar">{emp.firstName[0]}{emp.lastName[0]}</div>
                          <div>
                            <div style={{ fontWeight: 500 }}>{emp.firstName} {emp.lastName}</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{emp.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>{emp.department?.name}</td>
                      <td>{emp.designation}</td>
                      <td><span className="chip">{emp.employmentType}</span></td>
                      <td>₹{emp.salary?.toLocaleString('en-IN')}</td>
                      <td><span className={`badge ${statusBadge(emp.status)}`}>{emp.status}</span></td>
                      <td>{new Date(emp.joiningDate).toLocaleDateString()}</td>
                      {canEdit && (
                        <td onClick={e => e.stopPropagation()}>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button className="btn btn-secondary btn-sm" onClick={e => openEdit(e, emp)}>Edit</button>
                            {user?.role === 'Admin' && (
                              <button className="btn btn-danger btn-sm" onClick={e => { e.stopPropagation(); handleDelete(emp); }}>
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', padding: '16px 0 0' }}>
                <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
                <span style={{ padding: '5px 12px', color: 'var(--text-muted)' }}>{page} / {pages}</span>
                <button className="btn btn-secondary btn-sm" disabled={page === pages} onClick={() => setPage(p => p + 1)}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>

      <EmployeeModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={handleSave} departments={departments} initial={editEmployee} />

      {/* Undo Toast */}
      <UndoToast
        employee={deletedEmployee}
        onUndo={handleUndo}
        onDismiss={handleDismiss}
        secondsLeft={secondsLeft}
      />
    </div>
  );
}
