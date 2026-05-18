import React from 'react';

export default function LandingPage({ onNavigate }) {
  return (
    <div style={s.page}>
      {/* NAV */}
      <nav style={s.nav}>
        <div style={s.logo}>EMS</div>
        <div style={s.navLinks}>
          <button style={s.navBtn} onClick={() => onNavigate('login')}>Log In</button>
          <button style={s.navBtnPrimary} onClick={() => onNavigate('register')}>Register</button>
        </div>
      </nav>

      {/* HERO */}
      <div style={s.hero}>
        <div style={s.heroText}>
          <div style={s.badge}>✦ Employee Management System</div>
          <h1 style={s.heroTitle}>
            Manage Your<br />
            <span style={s.accent}>Workforce</span><br />
            Efficiently
          </h1>
          <p style={s.heroSub}>
            A complete HR platform to manage employees, track attendance,
            handle leaves, monitor projects and promotions — all in one place.
          </p>
          <div style={s.heroBtns}>
            <button style={s.ctaPrimary} onClick={() => onNavigate('register')}>
              Get Started →
            </button>
            <button style={s.ctaSecondary} onClick={() => onNavigate('login')}>
              Sign In
            </button>
          </div>
        </div>

        {/* Stats cards floating */}
        <div style={s.heroCards}>
          <div style={s.statCard}>
            <div style={s.statIcon}>👥</div>
            <div style={s.statNum}>500+</div>
            <div style={s.statLabel}>Employees</div>
          </div>
          <div style={{...s.statCard, ...s.statCardBlue}}>
            <div style={s.statIcon}>🏢</div>
            <div style={s.statNum}>20</div>
            <div style={s.statLabel}>Departments</div>
          </div>
          <div style={s.statCard}>
            <div style={s.statIcon}>📋</div>
            <div style={s.statNum}>98%</div>
            <div style={s.statLabel}>Attendance</div>
          </div>
          <div style={{...s.statCard, ...s.statCardGreen}}>
            <div style={s.statIcon}>🚀</div>
            <div style={s.statNum}>35</div>
            <div style={s.statLabel}>Projects</div>
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <div style={s.features}>
        {[
          { icon: '👤', title: 'Employee Profiles', desc: 'Complete employee directory with photos, roles and departments' },
          { icon: '📅', title: 'Attendance Tracking', desc: 'Daily attendance logs, schedules and sheet reports' },
          { icon: '🌴', title: 'Leave Management', desc: 'Apply, approve and track leave requests seamlessly' },
          { icon: '🏆', title: 'Promotions', desc: 'Track employee promotions and career growth history' },
          { icon: '🗂️', title: 'Project Management', desc: 'Assign and monitor ongoing and completed projects' },
          { icon: '📊', title: 'Analytics Dashboard', desc: 'Real-time stats and insights about your workforce' },
        ].map((f, i) => (
          <div key={i} style={s.featureCard}>
            <div style={s.featureIcon}>{f.icon}</div>
            <div style={s.featureTitle}>{f.title}</div>
            <div style={s.featureDesc}>{f.desc}</div>
          </div>
        ))}
      </div>

      <div style={s.footer}>EMS © 2026 — Employee Management System</div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', backgroundColor: '#0f172a', color: '#fff', fontFamily: 'system-ui, sans-serif' },
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 60px', borderBottom: '1px solid #1e293b' },
  logo: { fontSize: '28px', fontWeight: '800', color: '#6366f1', letterSpacing: '-1px' },
  navLinks: { display: 'flex', gap: '12px' },
  navBtn: { padding: '8px 20px', background: 'none', border: '1px solid #334155', color: '#94a3b8', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' },
  navBtnPrimary: { padding: '8px 20px', background: '#6366f1', border: 'none', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
  hero: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '80px 60px', gap: '40px', flexWrap: 'wrap' },
  heroText: { flex: '1', minWidth: '300px' },
  badge: { display: 'inline-block', background: '#1e1b4b', color: '#818cf8', padding: '6px 14px', borderRadius: '20px', fontSize: '13px', marginBottom: '20px', border: '1px solid #312e81' },
  heroTitle: { fontSize: '56px', fontWeight: '800', lineHeight: '1.1', margin: '0 0 20px', letterSpacing: '-2px' },
  accent: { color: '#6366f1' },
  heroSub: { fontSize: '17px', color: '#94a3b8', lineHeight: '1.7', marginBottom: '32px', maxWidth: '480px' },
  heroBtns: { display: 'flex', gap: '14px' },
  ctaPrimary: { padding: '14px 28px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' },
  ctaSecondary: { padding: '14px 28px', background: 'none', color: '#94a3b8', border: '1px solid #334155', borderRadius: '10px', fontSize: '16px', cursor: 'pointer' },
  heroCards: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', flex: '0 0 auto' },
  statCard: { background: '#1e293b', borderRadius: '16px', padding: '24px', textAlign: 'center', border: '1px solid #334155', minWidth: '130px' },
  statCardBlue: { background: '#1e1b4b', border: '1px solid #312e81' },
  statCardGreen: { background: '#064e3b', border: '1px solid #065f46' },
  statIcon: { fontSize: '28px', marginBottom: '8px' },
  statNum: { fontSize: '28px', fontWeight: '700', color: '#fff' },
  statLabel: { fontSize: '13px', color: '#94a3b8', marginTop: '4px' },
  features: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', padding: '40px 60px 80px' },
  featureCard: { background: '#1e293b', borderRadius: '14px', padding: '28px', border: '1px solid #334155' },
  featureIcon: { fontSize: '32px', marginBottom: '14px' },
  featureTitle: { fontSize: '16px', fontWeight: '600', marginBottom: '8px' },
  featureDesc: { fontSize: '14px', color: '#94a3b8', lineHeight: '1.6' },
  footer: { textAlign: 'center', padding: '24px', color: '#475569', borderTop: '1px solid #1e293b', fontSize: '14px' },
};
