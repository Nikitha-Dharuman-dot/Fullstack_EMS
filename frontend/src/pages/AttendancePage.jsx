import React, { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

// Modal for Admin/HR to mark attendance for any employee
function AttModal({ open, onClose, onSave, employees }) {
  const [form, setForm] = useState({ employee: '', date: new Date().toISOString().slice(0,10), checkIn: '', checkOut: '', status: 'Present', notes: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (open) { setForm({ employee: '', date: new Date().toISOString().slice(0,10), checkIn: '', checkOut: '', status: 'Present', notes: '' }); setError(''); } }, [open]);
  if (!open) return null;
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.employee || !form.date) return setError('Employee and date are required');
    setSaving(true);
    try {
      const payload = {
        ...form,
        employeeId: Number(form.employee),
        checkIn: form.checkIn ? new Date(`${form.date}T${form.checkIn}`) : undefined,
        checkOut: form.checkOut ? new Date(`${form.date}T${form.checkOut}`) : undefined,
      };
      await onSave(payload); onClose();
    } catch (err) { setError(err.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '480px' }}>
        <div className="modal-header"><div className="modal-title">Mark Attendance</div><button className="btn btn-secondary btn-icon" onClick={onClose}>✕</button></div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-group"><label className="form-label">Employee *</label>
            <select className="form-select" value={form.employee} onChange={e => set('employee', e.target.value)}>
              <option value="">Select employee</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName} ({e.employeeId})</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Date *</label><input className="form-input" type="date" value={form.date} onChange={e => set('date', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                {['Present','Absent','Late','Half Day','Holiday','Weekend'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Check In</label><input className="form-input" type="time" value={form.checkIn} onChange={e => set('checkIn', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Check Out</label><input className="form-input" type="time" value={form.checkOut} onChange={e => set('checkOut', e.target.value)} /></div>
          </div>
          <div className="form-group"><label className="form-label">Notes</label><input className="form-input" value={form.notes} onChange={e => set('notes', e.target.value)} /></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Mark Attendance'}</button>
        </div>
      </div>
    </div>
  );
}

// Modal for Employee to mark their own check-in/check-out
function SelfCheckModal({ open, onClose, onSave, employeeId }) {
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0,10), checkIn: '', checkOut: '', status: 'Present', notes: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (open) { setForm({ date: new Date().toISOString().slice(0,10), checkIn: '', checkOut: '', status: 'Present', notes: '' }); setError(''); } }, [open]);
  if (!open) return null;
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.date) return setError('Date is required');
    setSaving(true);
    try {
      const payload = {
        employeeId: Number(employeeId),
        date: form.date,
        status: form.status,
        notes: form.notes,
        checkIn: form.checkIn ? new Date(`${form.date}T${form.checkIn}`) : undefined,
        checkOut: form.checkOut ? new Date(`${form.date}T${form.checkOut}`) : undefined,
      };
      await onSave(payload); onClose();
    } catch (err) { setError(err.response?.data?.detail || err.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '440px' }}>
        <div className="modal-header"><div className="modal-title">Mark My Attendance</div><button className="btn btn-secondary btn-icon" onClick={onClose}>✕</button></div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-row">
            <div className="form-group"><label className="form-label">Date *</label><input className="form-input" type="date" value={form.date} onChange={e => set('date', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                {['Present','Absent','Late','Half Day'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Check In Time</label><input className="form-input" type="time" value={form.checkIn} onChange={e => set('checkIn', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Check Out Time</label><input className="form-input" type="time" value={form.checkOut} onChange={e => set('checkOut', e.target.value)} /></div>
          </div>
          <div className="form-group"><label className="form-label">Notes</label><input className="form-input" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Optional notes..." /></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Submit Attendance'}</button>
        </div>
      </div>
    </div>
  );
}

export default function AttendancePage() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [empFilter, setEmpFilter] = useState('');

  const isAdmin = user?.role === 'Admin' || user?.role === 'HR';
  const isEmployee = user?.role === 'Employee';
  const myEmployeeId = user?.employeeId;

  const fetch = useCallback(() => {
    setLoading(true);
    // Employee sees only their own records
    const employeeParam = isEmployee ? myEmployeeId : (empFilter || undefined);
    api.get('/attendance', { params: { month, year, ...(employeeParam && { employee: employeeParam }), limit: 100 } })
      .then(r => setRecords(r.data.records || []))
      .finally(() => setLoading(false));
  }, [month, year, empFilter, isEmployee, myEmployeeId]);

  useEffect(fetch, [fetch]);

  useEffect(() => {
    if (isAdmin) {
      api.get('/employees', { params: { limit: 100 } }).then(r => setEmployees(r.data.employees));
    }
  }, [isAdmin]);

  const handleSave = async (form) => {
    await api.post('/attendance', form);
    fetch();
  };

  const statusBadge = (s) => ({ Present: 'badge-green', Absent: 'badge-red', Late: 'badge-yellow', 'Half Day': 'badge-yellow', Holiday: 'badge-blue', Weekend: 'badge-gray' }[s] || 'badge-gray');

  const summary = {
    present: records.filter(r => r.status === 'Present').length,
    absent: records.filter(r => r.status === 'Absent').length,
    late: records.filter(r => r.status === 'Late').length,
    totalHours: records.reduce((s, r) => s + (Number(r.workHours) || 0), 0).toFixed(1),
  };

  return (
    <div className="page-body">
      <div className="page-header">
        <div>
          <div className="page-title">
            {isEmployee ? 'My Attendance' : 'Attendance'}
          </div>
          {isEmployee && (
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Viewing your personal attendance records
            </div>
          )}
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          {isEmployee ? '+ Mark My Attendance' : '+ Mark Attendance'}
        </button>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: '20px' }}>
        {[['✅', 'Present', summary.present, '#22d3a4'],['❌', 'Absent', summary.absent, '#f56565'],['⏰', 'Late', summary.late, '#f6ad55'],['⏱️', 'Total Hours', summary.totalHours + 'h', '#6c8ef5']].map(([icon, label, value, color]) => (
          <div key={label} className="stat-card">
            <div className="stat-icon" style={{ background: color + '22' }}>{icon}</div>
            <div><div className="stat-value">{value}</div><div className="stat-label">{label}</div></div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="filters">
          <select className="form-select" style={{ width: '160px' }} value={month} onChange={e => setMonth(Number(e.target.value))}>
            {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <select className="form-select" style={{ width: '100px' }} value={year} onChange={e => setYear(Number(e.target.value))}>
            {[2023,2024,2025,2026].map(y => <option key={y}>{y}</option>)}
          </select>
          {isAdmin && (
            <select className="form-select" style={{ width: '200px' }} value={empFilter} onChange={e => setEmpFilter(e.target.value)}>
              <option value="">All Employees</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
            </select>
          )}
        </div>
      </div>

      <div className="card">
        {loading ? <div className="loading-center"><div className="spinner"/></div> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {!isEmployee && <th>Employee</th>}
                  <th>Date</th><th>Check In</th><th>Check Out</th><th>Hours</th><th>Overtime</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan={isEmployee ? 6 : 7}><div className="empty-state"><div className="empty-state-icon">📅</div><div>No attendance records for this period</div></div></td></tr>
                ) : records.map(r => (
                  <tr key={r.id}>
                    {!isEmployee && (
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{r.employee?.firstName?.[0]}{r.employee?.lastName?.[0]}</div>
                          <span>{r.employee?.firstName} {r.employee?.lastName}</span>
                        </div>
                      </td>
                    )}
                    <td>{new Date(r.date).toLocaleDateString()}</td>
                    <td>{r.checkIn ? new Date(r.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                    <td>{r.checkOut ? new Date(r.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                    <td>{r.workHours ? `${Number(r.workHours).toFixed(1)}h` : '—'}</td>
                    <td>{Number(r.overtime) > 0 ? <span style={{ color: 'var(--success)' }}>+{Number(r.overtime).toFixed(1)}h</span> : '—'}</td>
                    <td><span className={`badge ${statusBadge(r.status)}`}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isAdmin ? (
        <AttModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={handleSave} employees={employees} />
      ) : (
        <SelfCheckModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={handleSave} employeeId={myEmployeeId} />
      )}
    </div>
  );
}
