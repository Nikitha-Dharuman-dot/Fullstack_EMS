import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

function DeptModal({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState({ name: '', code: '', description: '', budget: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initial) setForm({ name: initial.name || '', code: initial.code || '', description: initial.description || '', budget: initial.budget || '' });
    else setForm({ name: '', code: '', description: '', budget: '' });
    setError('');
  }, [initial, open]);

  if (!open) return null;
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!form.name || !form.code) return setError('Name and code are required');
    setSaving(true);
    try { await onSave(form); onClose(); }
    catch (err) { setError(err.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '440px' }}>
        <div className="modal-header">
          <div className="modal-title">{initial ? 'Edit Department' : 'Add Department'}</div>
          <button className="btn btn-secondary btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-row">
            <div className="form-group"><label className="form-label">Name *</label><input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Code *</label><input className="form-input" value={form.code} onChange={e => set('code', e.target.value.toUpperCase())} placeholder="ENG" /></div>
          </div>
          <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" value={form.description} onChange={e => set('description', e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Budget (₹)</label><input className="form-input" type="number" value={form.budget} onChange={e => set('budget', e.target.value)} /></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </div>
    </div>
  );
}

export default function DepartmentsPage() {
  const { user } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editDept, setEditDept] = useState(null);
  const isAdmin = user?.role === 'Admin';

  const fetch = () => {
    setLoading(true);
    api.get('/departments').then(r => setDepartments(r.data)).finally(() => setLoading(false));
  };
  useEffect(fetch, []);

  const handleSave = async (form) => {
    if (editDept) await api.put(`/departments/${editDept._id}`, form);
    else await api.post('/departments', form);
    fetch();
  };

  const openEdit = (dept) => { setEditDept(dept); setModalOpen(true); };
  const openAdd = () => { setEditDept(null); setModalOpen(true); };

  return (
    <div className="page-body">
      <div className="page-header">
        <div className="page-title">Departments</div>
        {isAdmin && <button className="btn btn-primary" onClick={openAdd}>+ Add Department</button>}
      </div>

      {loading ? <div className="loading-center"><div className="spinner"/></div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {departments.map(dept => (
            <div key={dept._id} className="card">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '15px', fontWeight: 700, color: 'var(--text)' }}>{dept.name}</span>
                    <span className="badge badge-blue">{dept.code}</span>
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '12.5px' }}>{dept.description}</div>
                </div>
                {isAdmin && <button className="btn btn-secondary btn-sm" onClick={() => openEdit(dept)}>Edit</button>}
              </div>
              <div className="divider" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>Employees</div>
                  <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '20px', fontWeight: 700, color: 'var(--accent)' }}>{dept.employeeCount || 0}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>Budget</div>
                  <div style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '16px', fontWeight: 700, color: 'var(--text)' }}>₹{(dept.budget || 0).toLocaleString('en-IN')}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <DeptModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={handleSave} initial={editDept} />
    </div>
  );
}
