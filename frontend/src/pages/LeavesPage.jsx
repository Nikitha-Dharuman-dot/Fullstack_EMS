import React, { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

// Leave modal — for employee it auto-fills their own ID
function LeaveModal({ open, onClose, onSave, employees, isEmployee, myEmployeeId }) {
  const [form, setForm] = useState({ employee: '', leaveType: 'Annual', startDate: '', endDate: '', reason: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({
        employee: isEmployee ? String(myEmployeeId) : '',
        leaveType: 'Annual', startDate: '', endDate: '', reason: ''
      });
      setError('');
    }
  }, [open, isEmployee, myEmployeeId]);

  if (!open) return null;
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.employee || !form.startDate || !form.endDate || !form.reason) return setError('All fields are required');
    setSaving(true);
    try {
      await onSave({ ...form, employeeId: Number(form.employee) });
      onClose();
    } catch (err) { setError(err.response?.data?.detail || err.response?.data?.message || 'Failed to submit'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '480px' }}>
        <div className="modal-header">
          <div className="modal-title">{isEmployee ? 'Apply for Leave' : 'Apply Leave for Employee'}</div>
          <button className="btn btn-secondary btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}

          {/* Employee selection — hidden for employees (auto-filled) */}
          {!isEmployee && (
            <div className="form-group"><label className="form-label">Employee *</label>
              <select className="form-select" value={form.employee} onChange={e => set('employee', e.target.value)}>
                <option value="">Select employee</option>
                {employees.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName} ({e.employeeId})</option>)}
              </select>
            </div>
          )}

          {isEmployee && (
            <div style={{ padding: '10px 14px', background: 'var(--primary-dim)', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', color: 'var(--primary)' }}>
              📋 Applying leave for yourself
            </div>
          )}

          <div className="form-group"><label className="form-label">Leave Type *</label>
            <select className="form-select" value={form.leaveType} onChange={e => set('leaveType', e.target.value)}>
              {['Annual','Sick','Casual','Maternity','Paternity','Unpaid','Other'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Start Date *</label><input className="form-input" type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">End Date *</label><input className="form-input" type="date" value={form.endDate} onChange={e => set('endDate', e.target.value)} /></div>
          </div>
          <div className="form-group"><label className="form-label">Reason *</label><textarea className="form-textarea" value={form.reason} onChange={e => set('reason', e.target.value)} placeholder="Brief reason for leave..." /></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Submitting...' : 'Submit Leave'}</button>
        </div>
      </div>
    </div>
  );
}

function RejectModal({ open, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  if (!open) return null;
  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: '400px' }}>
        <div className="modal-header"><div className="modal-title">Reject Leave</div></div>
        <div className="modal-body">
          <div className="form-group"><label className="form-label">Rejection Reason</label><textarea className="form-textarea" value={reason} onChange={e => setReason(e.target.value)} /></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={() => onConfirm(reason)}>Reject Leave</button>
        </div>
      </div>
    </div>
  );
}

export default function LeavesPage() {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [rejectLeave, setRejectLeave] = useState(null);

  const isAdmin = user?.role === 'Admin' || user?.role === 'HR';
  const isEmployee = user?.role === 'Employee';
  const myEmployeeId = user?.employeeId;
  const canApprove = isAdmin;

  const fetch = useCallback(() => {
    setLoading(true);
    // Employee sees only their own leaves
    const params = { limit: 50 };
    if (statusFilter) params.status = statusFilter;
    if (isEmployee && myEmployeeId) params.employee = myEmployeeId;

    api.get('/leaves', { params })
      .then(r => setLeaves(r.data.leaves || []))
      .finally(() => setLoading(false));
  }, [statusFilter, isEmployee, myEmployeeId]);

  useEffect(fetch, [fetch]);

  useEffect(() => {
    if (isAdmin) {
      api.get('/employees', { params: { limit: 100 } }).then(r => setEmployees(r.data.employees));
    }
  }, [isAdmin]);

  const handleSave = async (form) => {
    await api.post('/leaves', form);
    fetch();
  };

  const updateStatus = async (id, status, rejectionReason = '') => {
    await api.put(`/leaves/${id}/status`, { status, rejectionReason });
    fetch();
  };

  const statusBadge = (s) => ({ Approved: 'badge-green', Pending: 'badge-yellow', Rejected: 'badge-red', Cancelled: 'badge-gray' }[s] || 'badge-gray');
  const summary = {
    pending: leaves.filter(l => l.status === 'Pending').length,
    approved: leaves.filter(l => l.status === 'Approved').length,
    rejected: leaves.filter(l => l.status === 'Rejected').length,
  };

  return (
    <div className="page-body">
      <div className="page-header">
        <div>
          <div className="page-title">{isEmployee ? 'My Leave Requests' : 'Leave Requests'}</div>
          {isEmployee && (
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Viewing your personal leave history
            </div>
          )}
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>+ Apply Leave</button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '20px' }}>
        {[['📋', 'Pending', summary.pending, '#f6ad55'],['✅', 'Approved', summary.approved, '#22d3a4'],['❌', 'Rejected', summary.rejected, '#f56565']].map(([icon, label, value, color]) => (
          <div key={label} className="stat-card">
            <div className="stat-icon" style={{ background: color + '22' }}>{icon}</div>
            <div><div className="stat-value">{value}</div><div className="stat-label">{label}</div></div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="filters">
          <select className="form-select" style={{ width: '160px' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            {['Pending','Approved','Rejected','Cancelled'].map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? <div className="loading-center"><div className="spinner"/></div> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {!isEmployee && <th>Employee</th>}
                  <th>Leave Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th>
                  {canApprove && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr><td colSpan={isEmployee ? 6 : (canApprove ? 8 : 7)}>
                    <div className="empty-state"><div className="empty-state-icon">📄</div>
                    <div>{isEmployee ? 'You have no leave requests yet' : 'No leave requests found'}</div></div>
                  </td></tr>
                ) : leaves.map(l => (
                  <tr key={l.id}>
                    {!isEmployee && (
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{l.employee?.firstName?.[0]}{l.employee?.lastName?.[0]}</div>
                          <div>
                            <div style={{ fontWeight: 500 }}>{l.employee?.firstName} {l.employee?.lastName}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{l.employee?.employeeId}</div>
                          </div>
                        </div>
                      </td>
                    )}
                    <td><span className="chip">{l.leaveType}</span></td>
                    <td>{new Date(l.startDate).toLocaleDateString()}</td>
                    <td>{new Date(l.endDate).toLocaleDateString()}</td>
                    <td><strong>{l.totalDays}</strong></td>
                    <td style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>{l.reason}</td>
                    <td>
                      <div>
                        <span className={`badge ${statusBadge(l.status)}`}>{l.status}</span>
                        {l.status === 'Rejected' && l.rejectionReason && (
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{l.rejectionReason}</div>
                        )}
                      </div>
                    </td>
                    {canApprove && (
                      <td>
                        {l.status === 'Pending' && (
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button className="btn btn-success btn-sm" onClick={() => updateStatus(l.id, 'Approved')}>Approve</button>
                            <button className="btn btn-danger btn-sm" onClick={() => setRejectLeave(l.id)}>Reject</button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <LeaveModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        employees={employees}
        isEmployee={isEmployee}
        myEmployeeId={myEmployeeId}
      />
      <RejectModal
        open={!!rejectLeave}
        onClose={() => setRejectLeave(null)}
        onConfirm={(reason) => { updateStatus(rejectLeave, 'Rejected', reason); setRejectLeave(null); }}
      />
    </div>
  );
}
