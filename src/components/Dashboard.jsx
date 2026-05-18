import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import employeeApi from '../services/employeeApi';

export default function Dashboard({ onNavigate }) {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    employeeApi.getAll()
      .then(r => setEmployees(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const deptCount = new Set(employees.map(e => e.department)).size;
  const engCount  = employees.filter(e => e.department === 'Engineering').length;
  const hrCount   = employees.filter(e => e.department === 'HR').length;

  const stats = [
    { label: 'Total Employees', value: employees.length, icon: '👥', color: '#6366f1', bg: '#1e1b4b' },
    { label: 'Departments',     value: deptCount,         icon: '🏢', color: '#22c55e', bg: '#052e16' },
    { label: 'Engineering',     value: engCount,           icon: '💻', color: '#f59e0b', bg: '#1c1400' },
    { label: 'HR',              value: hrCount,            icon: '🤝', color: '#ec4899', bg: '#2d0f20' },
  ];

  const avatarColor = (name) => {
    const colors = ['#6366f1','#22c55e','#f59e0b','#ec4899','#06b6d4','#8b5cf6'];
    return colors[(name?.charCodeAt(0) || 0) % colors.length];
  };

  return (
    <div>
      {/* Greeting */}
      <div style={s.greeting}>
        <h1 style={s.greetTitle}>Good morning, {user?.name?.split(' ')[0]} 👋</h1>
        <p style={s.greetSub}>Here's what's happening with your team today.</p>
      </div>

      {/* Stat Cards */}
      <div style={s.statsGrid}>
        {stats.map((st, i) => (
          <div key={i} style={{ ...s.statCard, background: st.bg, border: `1px solid ${st.color}33` }}>
            <div style={{ ...s.statIcon, color: st.color }}>{st.icon}</div>
            <div style={{ ...s.statNum, color: st.color }}>{loading ? '...' : st.value}</div>
            <div style={s.statLabel}>{st.label}</div>
          </div>
        ))}
      </div>

      {/* Two columns */}
      <div style={s.twoCol}>
        {/* Recent Employees */}
        <div style={s.card}>
          <div style={s.cardHeader}>
            <h3 style={s.cardTitle}>Recent Employees</h3>
            <button style={s.viewAll} onClick={() => onNavigate('employees')}>View All →</button>
          </div>
          {loading ? <p style={s.muted}>Loading...</p> : (
            <table style={s.table}>
              <thead>
                <tr>
                  {['Name','Department','Job Title','Salary'].map(h => (
                    <th key={h} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {employees.slice(0,5).map(emp => (
                  <tr key={emp.id} style={s.tr}>
                    <td style={s.td}>
                      <div style={s.nameCell}>
                        <div style={{...s.avatar, background: avatarColor(emp.firstName)}}>
                          {emp.firstName?.[0]}{emp.lastName?.[0]}
                        </div>
                        <span>{emp.firstName} {emp.lastName}</span>
                      </div>
                    </td>
                    <td style={s.td}><span style={s.badge}>{emp.department}</span></td>
                    <td style={s.td}>{emp.jobTitle}</td>
                    <td style={s.td}>₹{emp.salary?.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Department breakdown */}
        <div style={s.card}>
          <div style={s.cardHeader}>
            <h3 style={s.cardTitle}>Department Breakdown</h3>
          </div>
          {['Engineering','HR','Finance','Marketing','Operations','Sales'].map(dept => {
            const count = employees.filter(e => e.department === dept).length;
            const pct = employees.length ? Math.round(count / employees.length * 100) : 0;
            return (
              <div key={dept} style={s.deptRow}>
                <div style={s.deptName}>{dept}</div>
                <div style={s.barBg}>
                  <div style={{ ...s.barFill, width: `${pct}%` }} />
                </div>
                <div style={s.deptCount}>{count}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const s = {
  greeting: { marginBottom: '24px' },
  greetTitle: { margin: '0 0 4px', fontSize: '24px', fontWeight: '700', color: '#f1f5f9' },
  greetSub: { margin: 0, color: '#64748b', fontSize: '14px' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' },
  statCard: { borderRadius: '14px', padding: '20px', textAlign: 'center' },
  statIcon: { fontSize: '28px', marginBottom: '8px' },
  statNum: { fontSize: '32px', fontWeight: '700', marginBottom: '4px' },
  statLabel: { fontSize: '13px', color: '#94a3b8' },
  twoCol: { display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' },
  card: { background: '#1e293b', borderRadius: '14px', padding: '20px', border: '1px solid #334155' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  cardTitle: { margin: 0, fontSize: '15px', fontWeight: '600', color: '#f1f5f9' },
  viewAll: { background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', fontSize: '13px' },
  muted: { color: '#64748b', fontSize: '14px' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
  th: { textAlign: 'left', padding: '8px', color: '#64748b', fontWeight: '500', fontSize: '12px', borderBottom: '1px solid #334155', textTransform: 'uppercase' },
  tr: { borderBottom: '1px solid #1e293b' },
  td: { padding: '10px 8px', color: '#cbd5e1', verticalAlign: 'middle' },
  nameCell: { display: 'flex', alignItems: 'center', gap: '8px' },
  avatar: { width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700', color: '#fff', flexShrink: 0 },
  badge: { background: '#1e1b4b', color: '#a5b4fc', padding: '2px 8px', borderRadius: '10px', fontSize: '12px' },
  deptRow: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' },
  deptName: { width: '90px', fontSize: '13px', color: '#94a3b8', flexShrink: 0 },
  barBg: { flex: 1, height: '6px', background: '#334155', borderRadius: '3px', overflow: 'hidden' },
  barFill: { height: '100%', background: '#6366f1', borderRadius: '3px', transition: 'width 0.3s' },
  deptCount: { width: '24px', fontSize: '13px', color: '#f1f5f9', textAlign: 'right' },
};
