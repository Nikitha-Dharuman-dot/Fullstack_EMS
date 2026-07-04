import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';

export default function EmployeeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [emp, setEmp] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('info');

  useEffect(() => {
    Promise.all([
      api.get(`/employees/${id}`),
      api.get('/attendance', { params: { employee: id, limit: 10 } }),
      api.get('/leaves', { params: { employee: id } }),
    ]).then(([empRes, attRes, leaveRes]) => {
      setEmp(empRes.data);
      setAttendance(attRes.data.records || []);
      setLeaves(leaveRes.data.leaves || []);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-center"><div className="spinner"/></div>;
  if (!emp) return <div className="page-body"><div className="empty-state">Employee not found</div></div>;

  const infoRows = [
    ['Employee ID', emp.employeeId],
    ['Email', emp.email],
    ['Phone', emp.phone || '—'],
    ['Gender', emp.gender || '—'],
    ['Date of Birth', emp.dateOfBirth ? new Date(emp.dateOfBirth).toLocaleDateString() : '—'],
    ['Designation', emp.designation],
    ['Employment Type', emp.employmentType],
    ['Department', emp.department?.name],
    ['Joining Date', new Date(emp.joiningDate).toLocaleDateString()],
    ['Salary', `₹${emp.salary?.toLocaleString('en-IN')}`],
  ];

  return (
    <div className="page-body">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/employees')}>← Back</button>
        <span style={{ color: 'var(--text-muted)' }}>/</span>
        <span style={{ color: 'var(--text-muted)' }}>Employees</span>
        <span style={{ color: 'var(--text-muted)' }}>/</span>
        <span>{emp.firstName} {emp.lastName}</span>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: 700, flexShrink: 0 }}>
            {emp.firstName[0]}{emp.lastName[0]}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '20px', fontWeight: 700, color: 'var(--text)' }}>{emp.firstName} {emp.lastName}</h2>
            <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{emp.designation} · {emp.department?.name}</div>
            <div style={{ marginTop: '8px' }}>
              <span className={`badge ${emp.status === 'Active' ? 'badge-green' : emp.status === 'On Leave' ? 'badge-yellow' : 'badge-red'}`}>{emp.status}</span>
            </div>
          </div>
          {(emp.skills || []).map(s => <span key={s} className="chip">{s}</span>)}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        {['info', 'attendance', 'leaves'].map(t => (
          <button key={t} className={`btn ${tab === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab(t)} style={{ textTransform: 'capitalize' }}>{t}</button>
        ))}
      </div>

      {tab === 'info' && (
        <div className="card">
          <div className="card-title">Employee Information</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0' }}>
            {infoRows.map(([label, value]) => (
              <div key={label} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</span>
                <span style={{ color: 'var(--text)', fontSize: '14px' }}>{value}</span>
              </div>
            ))}
          </div>
          {emp.emergencyContact?.name && (
            <>
              <div className="divider" />
              <div className="card-title">Emergency Contact</div>
              <div style={{ display: 'flex', gap: '20px', color: 'var(--text-muted)', fontSize: '13px' }}>
                <span>Name: <strong style={{ color: 'var(--text)' }}>{emp.emergencyContact.name}</strong></span>
                <span>Relation: <strong style={{ color: 'var(--text)' }}>{emp.emergencyContact.relation}</strong></span>
                <span>Phone: <strong style={{ color: 'var(--text)' }}>{emp.emergencyContact.phone}</strong></span>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'attendance' && (
        <div className="card">
          <div className="card-title">Recent Attendance</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Check In</th><th>Check Out</th><th>Hours</th><th>Status</th></tr></thead>
              <tbody>
                {attendance.length === 0 ? (
                  <tr><td colSpan={5}><div className="empty-state">No attendance records</div></td></tr>
                ) : attendance.map(a => (
                  <tr key={a._id}>
                    <td>{new Date(a.date).toLocaleDateString()}</td>
                    <td>{a.checkIn ? new Date(a.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                    <td>{a.checkOut ? new Date(a.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                    <td>{a.workHours ? `${a.workHours.toFixed(1)}h` : '—'}</td>
                    <td><span className={`badge ${a.status === 'Present' ? 'badge-green' : a.status === 'Late' ? 'badge-yellow' : a.status === 'Absent' ? 'badge-red' : 'badge-gray'}`}>{a.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'leaves' && (
        <div className="card">
          <div className="card-title">Leave History</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th></tr></thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr><td colSpan={6}><div className="empty-state">No leave records</div></td></tr>
                ) : leaves.map(l => (
                  <tr key={l._id}>
                    <td><span className="chip">{l.leaveType}</span></td>
                    <td>{new Date(l.startDate).toLocaleDateString()}</td>
                    <td>{new Date(l.endDate).toLocaleDateString()}</td>
                    <td>{l.totalDays}</td>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.reason}</td>
                    <td><span className={`badge ${l.status === 'Approved' ? 'badge-green' : l.status === 'Pending' ? 'badge-yellow' : l.status === 'Rejected' ? 'badge-red' : 'badge-gray'}`}>{l.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
