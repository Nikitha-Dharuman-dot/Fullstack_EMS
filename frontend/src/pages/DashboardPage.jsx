import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#6c8ef5', '#22d3a4', '#f6ad55', '#f56565', '#a78bfa', '#34d399'];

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

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/dashboard/stats').then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner"/></div>;
  if (!stats) return null;

  return (
    <div className="page-body">
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '2px' }}>Welcome back! Here's what's happening today.</div>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard icon="👥" label="Total Employees" value={stats.totalEmployees} color="#6c8ef5" />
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
              <XAxis dataKey="name" tick={{ fill: '#7e88a8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#7e88a8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid #2e3348', borderRadius: '8px', color: '#e8ecf4' }} />
              <Bar dataKey="count" fill="#6c8ef5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-title">Leave Distribution</div>
          {stats.leaveByType.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={stats.leaveByType} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={80} label={({ _id, percent }) => `${_id} ${(percent * 100).toFixed(0)}%`}>
                  {stats.leaveByType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid #2e3348', borderRadius: '8px', color: '#e8ecf4' }} />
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
            <thead>
              <tr><th>Employee</th><th>Department</th><th>Designation</th><th>Status</th><th>Joined</th></tr>
            </thead>
            <tbody>
              {stats.recentEmployees.map(emp => (
                <tr key={emp._id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/employees/${emp._id}`)}>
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
    </div>
  );
}
