import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * LAYOUT — Sidebar + Header shell
 *
 * Navigation items are filtered based on the logged-in user's role:
 *   Admin roles (Super Admin, Admin, HR Manager, Department Head):
 *     → see everything (Manage Employees, Departments, Leaves, etc.)
 *   Employee role:
 *     → sees only Dashboard, Attendance (own), Projects, Promotions
 */

const ALL_NAV_ITEMS = [
  { id: 'dashboard',   icon: '📊', label: 'Dashboard',          adminOnly: false },
  { id: 'employees',   icon: '👥', label: 'Manage Employees',   adminOnly: true,  group: 'Employee Management' },
  { id: 'departments', icon: '🏢', label: 'Departments',        adminOnly: true,  group: 'Employee Management' },
  { id: 'attendance',  icon: '📅', label: 'Attendance',         adminOnly: false, group: 'Attendance' },
  { id: 'leaves',      icon: '🌴', label: 'Manage Leaves',      adminOnly: true,  group: 'Leave Management' },
  { id: 'projects',    icon: '🗂️', label: 'Projects',           adminOnly: false, group: 'Projects' },
  { id: 'promotions',  icon: '🏆', label: 'Promotions',         adminOnly: false, group: 'Career' },
];

const ADMIN_ROLES = ['Super Admin', 'Admin', 'HR Manager', 'Department Head'];

export default function Layout({ activePage, onNavigate, children }) {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const isAdmin = ADMIN_ROLES.includes(user?.role);

  // Filter nav items based on role
  const navItems = ALL_NAV_ITEMS.filter(item => !item.adminOnly || isAdmin);
  const groups = [...new Set(navItems.map(n => n.group).filter(Boolean))];

  return (
    <div style={s.shell}>
      {/* SIDEBAR */}
      <aside style={{ ...s.sidebar, width: collapsed ? '64px' : '240px' }}>
        {/* Logo */}
        <div style={s.sideTop}>
          {!collapsed && <div style={s.logo}>EMS</div>}
          <button style={s.collapseBtn} onClick={() => setCollapsed(c => !c)}>
            {collapsed ? '→' : '←'}
          </button>
        </div>

        {/* Nav Items */}
        <nav style={s.nav}>
          {/* Dashboard (no group) */}
          <button
            style={{ ...s.navItem, ...(activePage === 'dashboard' ? s.navActive : {}) }}
            onClick={() => onNavigate('dashboard')}
          >
            <span style={s.navIcon}>📊</span>
            {!collapsed && <span style={s.navLabel}>Dashboard</span>}
          </button>

          {/* Grouped items */}
          {groups.map(group => (
            <div key={group}>
              {!collapsed && <div style={s.groupLabel}>{group}</div>}
              {navItems.filter(n => n.group === group).map(item => (
                <button
                  key={item.id}
                  style={{ ...s.navItem, ...(activePage === item.id ? s.navActive : {}) }}
                  onClick={() => onNavigate(item.id)}
                >
                  <span style={s.navIcon}>{item.icon}</span>
                  {!collapsed && <span style={s.navLabel}>{item.label}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        {/* User at bottom */}
        {!collapsed && (
          <div style={s.sideBottom}>
            <div style={s.userAvatar}>{user?.name?.[0] || 'U'}</div>
            <div style={s.userInfo}>
              <div style={s.userName}>{user?.name || 'User'}</div>
              <div style={s.userRole}>{user?.role || 'Employee'}</div>
            </div>
            <button style={s.logoutBtn} onClick={logout} title="Logout">⏻</button>
          </div>
        )}
      </aside>

      {/* MAIN AREA */}
      <div style={s.main}>
        {/* Top bar */}
        <header style={s.topBar}>
          <div style={s.topLeft}>
            <h2 style={s.pageTitle}>
              {ALL_NAV_ITEMS.find(n => n.id === activePage)?.label || 'Dashboard'}
            </h2>
          </div>
          <div style={s.topRight}>
            {/* Role badge */}
            <span style={{
              ...s.roleBadge,
              background: isAdmin ? '#1e1b4b' : '#052e16',
              color: isAdmin ? '#a5b4fc' : '#22c55e',
              borderColor: isAdmin ? '#4338ca' : '#166534',
            }}>
              {isAdmin ? '🔑 ' : '👤 '}{user?.role || 'Employee'}
            </span>
            <span style={s.topUser}>{user?.name}</span>
            <button style={s.topLogout} onClick={logout}>Logout</button>
          </div>
        </header>

        {/* Page content */}
        <main style={s.content}>
          {children}
        </main>
      </div>
    </div>
  );
}

const s = {
  shell: { display: 'flex', height: '100vh', overflow: 'hidden', background: '#0f172a', fontFamily: 'system-ui, sans-serif' },
  sidebar: { background: '#1e293b', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', transition: 'width 0.2s', flexShrink: 0, overflow: 'hidden' },
  sideTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 16px', borderBottom: '1px solid #334155' },
  logo: { fontSize: '24px', fontWeight: '800', color: '#6366f1', letterSpacing: '-1px' },
  collapseBtn: { background: 'none', border: '1px solid #334155', color: '#94a3b8', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', fontSize: '12px' },
  nav: { flex: 1, padding: '12px 8px', overflowY: 'auto' },
  groupLabel: { fontSize: '11px', color: '#475569', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', padding: '12px 8px 4px' },
  navItem: { width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', background: 'none', border: 'none', color: '#94a3b8', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', textAlign: 'left', transition: 'all 0.15s', marginBottom: '2px' },
  navActive: { background: '#312e81', color: '#a5b4fc' },
  navIcon: { fontSize: '16px', flexShrink: 0 },
  navLabel: { whiteSpace: 'nowrap' },
  sideBottom: { display: 'flex', alignItems: 'center', gap: '10px', padding: '16px', borderTop: '1px solid #334155' },
  userAvatar: { width: '34px', height: '34px', borderRadius: '50%', background: '#6366f1', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: '700', flexShrink: 0 },
  userInfo: { flex: 1, overflow: 'hidden' },
  userName: { fontSize: '13px', color: '#e2e8f0', fontWeight: '500', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  userRole: { fontSize: '11px', color: '#64748b' },
  logoutBtn: { background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '16px' },
  main: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  topBar: { background: '#1e293b', borderBottom: '1px solid #334155', padding: '14px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 },
  topLeft: {},
  pageTitle: { margin: 0, fontSize: '18px', fontWeight: '600', color: '#f1f5f9' },
  topRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  roleBadge: { padding: '4px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: '600', border: '1px solid' },
  topUser: { color: '#94a3b8', fontSize: '14px' },
  topLogout: { background: 'none', border: '1px solid #334155', color: '#94a3b8', padding: '6px 14px', borderRadius: '7px', cursor: 'pointer', fontSize: '13px' },
  content: { flex: 1, overflow: 'auto', padding: '24px 28px' },
};
