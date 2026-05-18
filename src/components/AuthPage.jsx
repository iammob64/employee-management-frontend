import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * AUTH PAGE — Login & Register
 * Password criteria:
 *  - Min 8 characters
 *  - At least one uppercase letter
 *  - At least one lowercase letter
 *  - At least one number
 *  - At least one special character (!@#$%^&*)
 */
export default function AuthPage({ mode, onNavigate, onSuccess }) {
  const { login, register, getUsers } = useAuth();
  const [isLogin, setIsLogin] = useState(mode === 'login');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'Admin' });
  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitErr, setSubmitErr] = useState('');

  // Password strength rules
  const rules = [
    { id: 'len',     label: 'At least 8 characters',         test: p => p.length >= 8 },
    { id: 'upper',   label: 'At least one uppercase letter',  test: p => /[A-Z]/.test(p) },
    { id: 'lower',   label: 'At least one lowercase letter',  test: p => /[a-z]/.test(p) },
    { id: 'number',  label: 'At least one number',            test: p => /\d/.test(p) },
    { id: 'special', label: 'At least one special character (!@#$%^&*)', test: p => /[!@#$%^&*]/.test(p) },
  ];

  const passScore = rules.filter(r => r.test(form.password)).length;
  const strengthLabel = ['', 'Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'][passScore];
  const strengthColor = ['', '#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981'][passScore];

  const handleChange = e => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    setSubmitErr('');
  };

  const validate = () => {
    const errs = {};
    if (!isLogin && !form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    if (!isLogin) {
      if (passScore < 5) errs.password = 'Password does not meet all requirements';
      if (form.password !== form.confirm) errs.confirm = 'Passwords do not match';
    }
    return errs;
  };

  const handleSubmit = e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    if (isLogin) {
      const users = getUsers();
      const found = users.find(u => u.email === form.email && u.password === form.password);
      if (!found) { setSubmitErr('Invalid email or password.'); return; }
      login(found);
      onSuccess();
    } else {
      const users = getUsers();
      if (users.find(u => u.email === form.email)) { setSubmitErr('Email already registered.'); return; }
      const newUser = register({ name: form.name, email: form.email, password: form.password, role: form.role });
      login(newUser);
      onSuccess();
    }
  };

  return (
    <div style={s.page}>
      <button style={s.backBtn} onClick={() => onNavigate('landing')}>← Back</button>

      <div style={s.card}>
        {/* Logo */}
        <div style={s.logo}>EMS</div>

        {/* Tabs */}
        <div style={s.tabs}>
          <button style={isLogin ? s.tabActive : s.tab} onClick={() => { setIsLogin(true); setErrors({}); setSubmitErr(''); }}>Sign In</button>
          <button style={!isLogin ? s.tabActive : s.tab} onClick={() => { setIsLogin(false); setErrors({}); setSubmitErr(''); }}>Register</button>
        </div>

        <h2 style={s.title}>{isLogin ? 'Welcome back' : 'Create account'}</h2>
        <p style={s.sub}>{isLogin ? 'Sign in to your account to continue' : 'Fill in your details to get started'}</p>

        {submitErr && <div style={s.errorBox}>{submitErr}</div>}

        <form onSubmit={handleSubmit}>
          {/* Name — register only */}
          {!isLogin && (
            <div style={s.field}>
              <label style={s.label}>Full Name</label>
              <input name="name" value={form.name} onChange={handleChange}
                style={{...s.input, ...(errors.name ? s.inputErr : {})}}
                placeholder="e.g. Rudra Singh" />
              {errors.name && <span style={s.errTxt}>{errors.name}</span>}
            </div>
          )}

          {/* Email */}
          <div style={s.field}>
            <label style={s.label}>Email Address</label>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              style={{...s.input, ...(errors.email ? s.inputErr : {})}}
              placeholder="e.g. rudra@gmail.com" />
            {errors.email && <span style={s.errTxt}>{errors.email}</span>}
          </div>

          {/* Role — register only */}
          {!isLogin && (
            <div style={s.field}>
              <label style={s.label}>Role</label>
              <select name="role" value={form.role} onChange={handleChange} style={s.input}>
                <option>Admin</option>
                <option>HR Manager</option>
                <option>Department Head</option>
                <option>Employee</option>
              </select>
            </div>
          )}

          {/* Password */}
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <div style={s.passWrap}>
              <input name="password" type={showPass ? 'text' : 'password'} value={form.password} onChange={handleChange}
                style={{...s.input, ...s.passInput, ...(errors.password ? s.inputErr : {})}}
                placeholder="Enter your password" />
              <button type="button" style={s.eyeBtn} onClick={() => setShowPass(p => !p)}>
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.password && <span style={s.errTxt}>{errors.password}</span>}

            {/* Password strength — show only on register */}
            {!isLogin && form.password && (
              <div style={s.strengthBox}>
                {/* Strength bar */}
                <div style={s.barRow}>
                  {[1,2,3,4,5].map(i => (
                    <div key={i} style={{
                      ...s.barSeg,
                      backgroundColor: i <= passScore ? strengthColor : '#334155'
                    }}/>
                  ))}
                  <span style={{...s.strengthLabel, color: strengthColor}}>{strengthLabel}</span>
                </div>
                {/* Rules checklist */}
                <div style={s.rulesList}>
                  {rules.map(r => (
                    <div key={r.id} style={s.ruleItem}>
                      <span style={{ color: r.test(form.password) ? '#22c55e' : '#64748b' }}>
                        {r.test(form.password) ? '✓' : '○'}
                      </span>
                      <span style={{ color: r.test(form.password) ? '#cbd5e1' : '#64748b', fontSize: '12px' }}>
                        {r.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Confirm password — register only */}
          {!isLogin && (
            <div style={s.field}>
              <label style={s.label}>Confirm Password</label>
              <div style={s.passWrap}>
                <input name="confirm" type={showConfirm ? 'text' : 'password'} value={form.confirm} onChange={handleChange}
                  style={{...s.input, ...s.passInput, ...(errors.confirm ? s.inputErr : {})}}
                  placeholder="Re-enter your password" />
                <button type="button" style={s.eyeBtn} onClick={() => setShowConfirm(p => !p)}>
                  {showConfirm ? '🙈' : '👁️'}
                </button>
              </div>
              {errors.confirm && <span style={s.errTxt}>{errors.confirm}</span>}
            </div>
          )}

          {isLogin && (
            <div style={s.forgotRow}>
              <span style={s.hint}>Default: admin@ems.com / Admin@123</span>
            </div>
          )}

          <button type="submit" style={s.submitBtn}>
            {isLogin ? 'Sign In →' : 'Create Account →'}
          </button>
        </form>
      </div>
    </div>
  );
}

const s = {
  page: { minHeight: '100vh', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: 'system-ui, sans-serif' },
  backBtn: { position: 'fixed', top: '20px', left: '20px', background: 'none', border: '1px solid #334155', color: '#94a3b8', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' },
  card: { background: '#1e293b', border: '1px solid #334155', borderRadius: '20px', padding: '40px', width: '100%', maxWidth: '440px' },
  logo: { fontSize: '32px', fontWeight: '800', color: '#6366f1', textAlign: 'center', marginBottom: '24px', letterSpacing: '-1px' },
  tabs: { display: 'flex', background: '#0f172a', borderRadius: '10px', padding: '4px', marginBottom: '24px' },
  tab: { flex: 1, padding: '8px', background: 'none', border: 'none', color: '#64748b', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' },
  tabActive: { flex: 1, padding: '8px', background: '#6366f1', border: 'none', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
  title: { fontSize: '22px', fontWeight: '700', color: '#f1f5f9', margin: '0 0 6px', textAlign: 'center' },
  sub: { color: '#64748b', fontSize: '14px', textAlign: 'center', marginBottom: '24px' },
  errorBox: { background: '#450a0a', border: '1px solid #7f1d1d', color: '#fca5a5', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', marginBottom: '16px' },
  field: { marginBottom: '16px' },
  label: { display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px', fontWeight: '500' },
  input: { width: '100%', padding: '10px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9', fontSize: '14px', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' },
  inputErr: { borderColor: '#ef4444' },
  errTxt: { color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' },
  passWrap: { position: 'relative' },
  passInput: { paddingRight: '44px' },
  eyeBtn: { position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' },
  strengthBox: { marginTop: '10px', background: '#0f172a', borderRadius: '8px', padding: '12px' },
  barRow: { display: 'flex', gap: '4px', alignItems: 'center', marginBottom: '10px' },
  barSeg: { flex: 1, height: '4px', borderRadius: '2px', transition: 'background 0.3s' },
  strengthLabel: { fontSize: '12px', fontWeight: '600', marginLeft: '8px', minWidth: '70px' },
  rulesList: { display: 'flex', flexDirection: 'column', gap: '4px' },
  ruleItem: { display: 'flex', gap: '8px', alignItems: 'center' },
  forgotRow: { marginBottom: '16px' },
  hint: { color: '#475569', fontSize: '12px' },
  submitBtn: { width: '100%', padding: '12px', background: '#6366f1', border: 'none', color: '#fff', borderRadius: '10px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', marginTop: '4px' },
};
