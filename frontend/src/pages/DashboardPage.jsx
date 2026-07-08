import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#2563eb', '#22d3a4', '#f6ad55', '#f56565', '#a78bfa', '#34d399'];

function StatCard({ icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: color + '22', fontSize: '20px' }}>{icon}</div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

// Dashboard for Admin/HR — shows all stats
function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/dashboard/stats').then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner"/></div>;
  if (!stats) return null;

  return (
    <>
      <div className="stats-grid">
        <StatCard icon="👥" label="Total Employees" value={stats.totalEmployees} color="#2563eb" />
        <StatCard icon="✅" label="Active Employees" value={stats.activeEmployees} color="#22d3a4" />
        <StatCard icon="🏢" label="Departments" value={stats.totalDepartments} color="#f6ad55" />
        <StatCard icon="📋" label="Pending Leaves" value={stats.pendingLeaves} color="#f56565" />
        <StatCard icon="📅" label="Present Today" value={stats.todayAttendance} color="#a78bfa" />
        <StatCard icon="🆕" label="New This Month" value={stats.monthlyNewHires} color="#34d399" />
      </div>

      <div className="grid-2" style={{ marginBottom: '20px' }}>
        <div className="card">
          <div className="card-title">Employees by Department</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.deptStats} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#0f172a' }} />
              <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-title">Leave Distribution</div>
          {stats.leaveByType.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={stats.leaveByType} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={80}
                  label={({ _id, percent }) => `${_id} ${(percent * 100).toFixed(0)}%`}>
                  {stats.leaveByType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#0f172a' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state"><div>No leave data yet</div></div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-title">Recently Added Employees</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Employee</th><th>Department</th><th>Designation</th><th>Status</th><th>Joined</th></tr></thead>
            <tbody>
              {stats.recentEmployees.map(emp => (
                <tr key={emp.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/employees/${emp.id}`)}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="avatar">{emp.firstName[0]}{emp.lastName[0]}</div>
                      <div>
                        <div style={{ fontWeight: 500 }}>{emp.firstName} {emp.lastName}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{emp.employeeId}</div>
                      </div>
                    </div>
                  </td>
                  <td>{emp.department?.name}</td>
                  <td>{emp.designation}</td>
                  <td><span className={`badge ${emp.status === 'Active' ? 'badge-green' : emp.status === 'On Leave' ? 'badge-yellow' : 'badge-red'}`}>{emp.status}</span></td>
                  <td>{new Date(emp.joiningDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// Dashboard for Employee — shows only their own info
function EmployeeDashboard({ user }) {
  const [empData, setEmpData] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const myEmployeeId = user?.employeeId;
  const now = new Date();

  useEffect(() => {
    if (!myEmployeeId) return setLoading(false);
    Promise.all([
      api.get(`/employees/${myEmployeeId}`),
      api.get('/attendance', { params: { employee: myEmployeeId, month: now.getMonth() + 1, year: now.getFullYear(), limit: 30 } }),
      api.get('/leaves', { params: { employee: myEmployeeId, limit: 10 } }),
    ]).then(([empRes, attRes, leaveRes]) => {
      setEmpData(empRes.data);
      setAttendance(attRes.data.records || []);
      setLeaves(leaveRes.data.leaves || []);
    }).finally(() => setLoading(false));
  }, [myEmployeeId]);

  if (loading) return <div className="loading-center"><div className="spinner"/></div>;
  if (!empData) return (
    <div className="card">
      <div className="empty-state">
        <div className="empty-state-icon">👤</div>
        <div>Your employee profile is not linked. Please contact HR.</div>
      </div>
    </div>
  );

  const present = attendance.filter(a => a.status === 'Present').length;
  const absent = attendance.filter(a => a.status === 'Absent').length;
  const late = attendance.filter(a => a.status === 'Late').length;
  const totalHours = attendance.reduce((s, a) => s + (Number(a.workHours) || 0), 0).toFixed(1);
  const pendingLeaves = leaves.filter(l => l.status === 'Pending').length;
  const approvedLeaves = leaves.filter(l => l.status === 'Approved').length;

  return (
    <>
      {/* Profile Card */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: 700, flexShrink: 0 }}>
            {empData.firstName[0]}{empData.lastName[0]}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '20px', fontWeight: 700, color: 'var(--text)' }}>
              {empData.firstName} {empData.lastName}
            </h2>
            <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{empData.designation} · {empData.department?.name}</div>
            <div style={{ marginTop: '6px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className="chip">🪪 {empData.employeeId}</span>
              <span className="chip">📧 {empData.email}</span>
              <span className="chip">📞 {empData.phone || '—'}</span>
              <span className={`badge ${empData.status === 'Active' ? 'badge-green' : 'badge-yellow'}`}>{empData.status}</span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Joined</div>
            <div style={{ fontWeight: 600, color: 'var(--text)' }}>{new Date(empData.joiningDate).toLocaleDateString()}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>Salary</div>
            <div style={{ fontWeight: 600, color: 'var(--text)' }}>₹{Number(empData.salary).toLocaleString('en-IN')}</div>
          </div>
        </div>
      </div>

      {/* This month's attendance stats */}
      <div style={{ marginBottom: '8px', fontFamily: 'Space Grotesk, sans-serif', fontWeight: 700, color: 'var(--text)', fontSize: '14px' }}>
        This Month's Attendance
      </div>
      <div className="stats-grid" style={{ marginBottom: '20px' }}>
        <StatCard icon="✅" label="Present" value={present} color="#22d3a4" />
        <StatCard icon="❌" label="Absent" value={absent} color="#f56565" />
        <StatCard icon="⏰" label="Late" value={late} color="#f6ad55" />
        <StatCard icon="⏱️" label="Total Hours" value={totalHours + 'h'} color="#2563eb" />
        <StatCard icon="📋" label="Pending Leaves" value={pendingLeaves} color="#f6ad55" />
        <StatCard icon="✅" label="Approved Leaves" value={approvedLeaves} color="#22d3a4" />
      </div>

      {/* Recent attendance */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-title">Recent Attendance</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Check In</th><th>Check Out</th><th>Hours</th><th>Status</th></tr></thead>
            <tbody>
              {attendance.slice(0, 7).length === 0 ? (
                <tr><td colSpan={5}><div className="empty-state">No attendance records this month</div></td></tr>
              ) : attendance.slice(0, 7).map(a => (
                <tr key={a.id}>
                  <td>{new Date(a.date).toLocaleDateString()}</td>
                  <td>{a.checkIn ? new Date(a.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                  <td>{a.checkOut ? new Date(a.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                  <td>{a.workHours ? `${Number(a.workHours).toFixed(1)}h` : '—'}</td>
                  <td><span className={`badge ${{ Present: 'badge-green', Absent: 'badge-red', Late: 'badge-yellow', 'Half Day': 'badge-yellow' }[a.status] || 'badge-gray'}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Leave history */}
      <div className="card">
        <div className="card-title">Leave History</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Status</th></tr></thead>
            <tbody>
              {leaves.length === 0 ? (
                <tr><td colSpan={5}><div className="empty-state">No leave records yet</div></td></tr>
              ) : leaves.map(l => (
                <tr key={l.id}>
                  <td><span className="chip">{l.leaveType}</span></td>
                  <td>{new Date(l.startDate).toLocaleDateString()}</td>
                  <td>{new Date(l.endDate).toLocaleDateString()}</td>
                  <td>{l.totalDays}</td>
                  <td><span className={`badge ${{ Approved: 'badge-green', Pending: 'badge-yellow', Rejected: 'badge-red', Cancelled: 'badge-gray' }[l.status]}`}>{l.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const isEmployee = user?.role === 'Employee';

  return (
    <div className="page-body">
      <div className="page-header">
        <div>
          <div className="page-title">
            {isEmployee ? `Welcome, ${user?.name?.split(' ')[0]}! 👋` : 'Dashboard'}
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '2px' }}>
            {isEmployee ? 'Here\'s your personal overview' : 'Welcome back! Here\'s what\'s happening today.'}
          </div>
        </div>
      </div>

      {isEmployee ? <EmployeeDashboard user={user} /> : <AdminDashboard />}
    </div>
  );
}
