import React, { useState, useEffect } from 'react';
import employeeApi from '../services/employeeApi';

const DEPT_OPTIONS = ['Engineering','HR','Finance','Marketing','Operations','Sales'];
const avatarColors = ['#6366f1','#22c55e','#f59e0b','#ec4899','#06b6d4','#8b5cf6','#ef4444','#f97316'];
const getColor = (name) => avatarColors[(name?.charCodeAt(0) || 0) % avatarColors.length];

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState(null);
  const [msg, setMsg]           = useState(null);
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = () => {
    setLoading(true);
    employeeApi.getAll()
      .then(r => setEmployees(r.data))
      .finally(() => setLoading(false));
  };

  const notify = (text, type='success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg(null), 3500);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}?`)) return;
    try {
      await employeeApi.delete(id);
      notify(`${name} deleted.`);
      fetchAll();
    } catch { notify('Delete failed.', 'error'); }
  };

  const filtered = employees.filter(e => {
    const matchSearch = `${e.firstName} ${e.lastName}`.toLowerCase().includes(search.toLowerCase());
    const matchDept = deptFilter === 'All' || e.department === deptFilter;
    return matchSearch && matchDept;
  });

  return (
    <div>
      {msg && <div style={{...s.msg, ...(msg.type==='error'?s.msgErr:s.msgOk)}}>{msg.text}</div>}

      {/* Toolbar */}
      <div style={s.toolbar}>
        <input style={s.search} placeholder="🔍 Search employees..." value={search} onChange={e=>setSearch(e.target.value)} />
        <select style={s.select} value={deptFilter} onChange={e=>setDeptFilter(e.target.value)}>
          <option>All</option>
          {DEPT_OPTIONS.map(d => <option key={d}>{d}</option>)}
        </select>
        <div style={s.viewBtns}>
          <button style={{...s.viewBtn, ...(viewMode==='table'?s.viewBtnActive:{})}} onClick={()=>setViewMode('table')}>☰ Table</button>
          <button style={{...s.viewBtn, ...(viewMode==='grid'?s.viewBtnActive:{})}} onClick={()=>setViewMode('grid')}>⊞ Grid</button>
        </div>
        <button style={s.addBtn} onClick={()=>{ setEditing(null); setShowForm(true); }}>+ Add Employee</button>
      </div>

      <p style={s.count}>Showing <strong style={{color:'#f1f5f9'}}>{filtered.length}</strong> of {employees.length} employees</p>

      {/* TABLE VIEW */}
      {viewMode === 'table' && (
        <div style={s.card}>
          {loading ? <p style={s.muted}>Loading...</p> : (
            <table style={s.table}>
              <thead>
                <tr>{['#','Employee','Email','Department','Job Title','Salary','Actions'].map(h=>(
                  <th key={h} style={s.th}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {filtered.map((emp,i) => (
                  <tr key={emp.id} style={s.tr}>
                    <td style={s.td}><span style={s.rowNum}>{i+1}</span></td>
                    <td style={s.td}>
                      <div style={s.nameCell}>
                        <div style={{...s.avatar, background: getColor(emp.firstName)}}>
                          {emp.firstName?.[0]}{emp.lastName?.[0]}
                        </div>
                        <div>
                          <div style={s.fullName}>{emp.firstName} {emp.lastName}</div>
                          <div style={s.empId}>ID: {emp.id}</div>
                        </div>
                      </div>
                    </td>
                    <td style={s.td}><a href={`mailto:${emp.email}`} style={s.email}>{emp.email}</a></td>
                    <td style={s.td}><span style={s.badge}>{emp.department}</span></td>
                    <td style={s.td}>{emp.jobTitle}</td>
                    <td style={s.td}><span style={s.salary}>₹{emp.salary?.toLocaleString('en-IN')}</span></td>
                    <td style={s.td}>
                      <button style={s.editBtn} onClick={()=>{ setEditing(emp); setShowForm(true); }}>✏️ Edit</button>
                      <button style={s.delBtn} onClick={()=>handleDelete(emp.id, `${emp.firstName} ${emp.lastName}`)}>🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* GRID VIEW */}
      {viewMode === 'grid' && (
        <div style={s.grid}>
          {filtered.map(emp => (
            <div key={emp.id} style={s.gridCard}>
              <div style={{...s.gridAvatar, background: getColor(emp.firstName)}}>
                {emp.firstName?.[0]}{emp.lastName?.[0]}
              </div>
              <div style={s.gridName}>{emp.firstName} {emp.lastName}</div>
              <div style={s.gridTitle}>{emp.jobTitle}</div>
              <span style={s.badge}>{emp.department}</span>
              <div style={s.gridEmail}>{emp.email}</div>
              <div style={s.gridSalary}>₹{emp.salary?.toLocaleString('en-IN')}</div>
              <div style={s.gridActions}>
                <button style={s.editBtn} onClick={()=>{ setEditing(emp); setShowForm(true); }}>✏️ Edit</button>
                <button style={s.delBtn} onClick={()=>handleDelete(emp.id, `${emp.firstName} ${emp.lastName}`)}>🗑️ Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FORM MODAL */}
      {showForm && <EmployeeFormModal editing={editing} onClose={()=>setShowForm(false)} onSaved={()=>{ setShowForm(false); fetchAll(); notify(editing ? 'Employee updated!' : 'Employee added!'); }} onError={msg=>notify(msg,'error')} />}
    </div>
  );
}

function EmployeeFormModal({ editing, onClose, onSaved, onError }) {
  const blank = { firstName:'', lastName:'', email:'', department:'', jobTitle:'', salary:'' };
  const [form, setForm] = useState(editing ? { ...editing, salary: editing.salary || '' } : blank);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'Required';
    if (!form.lastName.trim()) e.lastName = 'Required';
    if (!form.email.trim()) e.email = 'Required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!form.department) e.department = 'Required';
    if (!form.jobTitle.trim()) e.jobTitle = 'Required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    try {
      if (editing) await employeeApi.update(editing.id, form);
      else await employeeApi.create(form);
      onSaved();
    } catch (err) {
      onError(err.response?.data?.error || 'Something went wrong');
    }
  };

  const f = (name, label, type='text', placeholder='') => (
    <div style={ms.field}>
      <label style={ms.label}>{label}</label>
      <input type={type} name={name} value={form[name]} onChange={e=>{ setForm(p=>({...p,[name]:e.target.value})); setErrors(p=>({...p,[name]:''})); }}
        style={{...ms.input, ...(errors[name]?ms.inputErr:{})}} placeholder={placeholder} />
      {errors[name] && <span style={ms.err}>{errors[name]}</span>}
    </div>
  );

  return (
    <div style={ms.overlay}>
      <div style={ms.modal}>
        <div style={ms.header}>
          <h3 style={ms.title}>{editing ? '✏️ Edit Employee' : '➕ Add Employee'}</h3>
          <button onClick={onClose} style={ms.closeBtn}>✕</button>
        </div>
        <form onSubmit={handleSubmit} style={ms.body}>
          <div style={ms.row}>
            {f('firstName','First Name','text','e.g. Arjun')}
            {f('lastName','Last Name','text','e.g. Sharma')}
          </div>
          {f('email','Email','email','e.g. arjun@ems.com')}
          <div style={ms.field}>
            <label style={ms.label}>Department</label>
            <select value={form.department} onChange={e=>{ setForm(p=>({...p,department:e.target.value})); setErrors(p=>({...p,department:''})); }}
              style={{...ms.input,...(errors.department?ms.inputErr:{})}}>
              <option value="">Select department</option>
              {['Engineering','HR','Finance','Marketing','Operations','Sales'].map(d=><option key={d}>{d}</option>)}
            </select>
            {errors.department && <span style={ms.err}>{errors.department}</span>}
          </div>
          {f('jobTitle','Job Title','text','e.g. Software Engineer')}
          {f('salary','Salary (₹)','number','e.g. 800000')}
          <div style={ms.footer}>
            <button type="button" onClick={onClose} style={ms.cancelBtn}>Cancel</button>
            <button type="submit" style={ms.saveBtn}>{editing?'Update':'Add Employee'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const s = {
  msg: { padding:'10px 16px', borderRadius:'8px', marginBottom:'16px', fontSize:'14px', fontWeight:'500' },
  msgOk: { background:'#052e16', color:'#86efac', border:'1px solid #166534' },
  msgErr: { background:'#450a0a', color:'#fca5a5', border:'1px solid #7f1d1d' },
  toolbar: { display:'flex', gap:'10px', flexWrap:'wrap', marginBottom:'12px', alignItems:'center' },
  search: { flex:'1', minWidth:'180px', padding:'9px 14px', background:'#1e293b', border:'1px solid #334155', borderRadius:'8px', color:'#f1f5f9', fontSize:'14px', outline:'none' },
  select: { padding:'9px 12px', background:'#1e293b', border:'1px solid #334155', borderRadius:'8px', color:'#f1f5f9', fontSize:'14px', cursor:'pointer' },
  viewBtns: { display:'flex', gap:'4px' },
  viewBtn: { padding:'8px 12px', background:'#1e293b', border:'1px solid #334155', color:'#94a3b8', borderRadius:'7px', cursor:'pointer', fontSize:'13px' },
  viewBtnActive: { background:'#312e81', color:'#a5b4fc', border:'1px solid #4338ca' },
  addBtn: { padding:'9px 18px', background:'#6366f1', border:'none', color:'#fff', borderRadius:'8px', cursor:'pointer', fontSize:'14px', fontWeight:'600' },
  count: { color:'#64748b', fontSize:'13px', marginBottom:'12px' },
  card: { background:'#1e293b', borderRadius:'14px', padding:'16px', border:'1px solid #334155', overflowX:'auto' },
  muted: { color:'#64748b', fontSize:'14px' },
  table: { width:'100%', borderCollapse:'collapse', fontSize:'13px' },
  th: { textAlign:'left', padding:'8px 10px', color:'#64748b', fontWeight:'500', fontSize:'11px', borderBottom:'1px solid #334155', textTransform:'uppercase', letterSpacing:'0.5px' },
  tr: { borderBottom:'1px solid #1e293b' },
  td: { padding:'10px', color:'#cbd5e1', verticalAlign:'middle' },
  rowNum: { color:'#475569' },
  nameCell: { display:'flex', alignItems:'center', gap:'10px' },
  avatar: { width:'34px', height:'34px', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'12px', fontWeight:'700', color:'#fff', flexShrink:0 },
  fullName: { fontWeight:'500', color:'#f1f5f9', fontSize:'13px' },
  empId: { color:'#475569', fontSize:'11px' },
  email: { color:'#818cf8', textDecoration:'none', fontSize:'12px' },
  badge: { background:'#1e1b4b', color:'#a5b4fc', padding:'2px 8px', borderRadius:'10px', fontSize:'12px' },
  salary: { color:'#4ade80', fontWeight:'500' },
  editBtn: { padding:'4px 10px', background:'none', border:'1px solid #334155', color:'#94a3b8', borderRadius:'6px', cursor:'pointer', fontSize:'12px', marginRight:'4px' },
  delBtn: { padding:'4px 10px', background:'none', border:'1px solid #7f1d1d', color:'#f87171', borderRadius:'6px', cursor:'pointer', fontSize:'12px' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))', gap:'16px' },
  gridCard: { background:'#1e293b', borderRadius:'14px', padding:'20px', border:'1px solid #334155', textAlign:'center', display:'flex', flexDirection:'column', alignItems:'center', gap:'6px' },
  gridAvatar: { width:'60px', height:'60px', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'20px', fontWeight:'700', color:'#fff', marginBottom:'4px' },
  gridName: { fontWeight:'600', color:'#f1f5f9', fontSize:'15px' },
  gridTitle: { color:'#94a3b8', fontSize:'13px' },
  gridEmail: { color:'#818cf8', fontSize:'12px', marginTop:'4px' },
  gridSalary: { color:'#4ade80', fontSize:'13px', fontWeight:'500' },
  gridActions: { display:'flex', gap:'6px', marginTop:'8px' },
};

const ms = {
  overlay: { position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000 },
  modal: { background:'#1e293b', border:'1px solid #334155', borderRadius:'16px', width:'90%', maxWidth:'520px', maxHeight:'90vh', overflowY:'auto' },
  header: { display:'flex', justifyContent:'space-between', alignItems:'center', padding:'20px 24px', borderBottom:'1px solid #334155' },
  title: { margin:0, color:'#f1f5f9', fontSize:'16px', fontWeight:'600' },
  closeBtn: { background:'none', border:'none', color:'#64748b', fontSize:'18px', cursor:'pointer' },
  body: { padding:'24px' },
  row: { display:'flex', gap:'14px' },
  field: { flex:1, marginBottom:'14px' },
  label: { display:'block', color:'#94a3b8', fontSize:'12px', marginBottom:'5px', fontWeight:'500' },
  input: { width:'100%', padding:'9px 12px', background:'#0f172a', border:'1px solid #334155', borderRadius:'7px', color:'#f1f5f9', fontSize:'14px', outline:'none', boxSizing:'border-box', fontFamily:'inherit' },
  inputErr: { borderColor:'#ef4444' },
  err: { color:'#ef4444', fontSize:'11px', marginTop:'3px', display:'block' },
  footer: { display:'flex', justifyContent:'flex-end', gap:'10px', marginTop:'8px' },
  cancelBtn: { padding:'9px 18px', background:'none', border:'1px solid #334155', color:'#94a3b8', borderRadius:'8px', cursor:'pointer', fontSize:'14px' },
  saveBtn: { padding:'9px 20px', background:'#6366f1', border:'none', color:'#fff', borderRadius:'8px', cursor:'pointer', fontSize:'14px', fontWeight:'600' },
};
