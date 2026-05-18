import React, { useState } from 'react';

const SAMPLE_LEAVES = [
 
  { id:1, name:'AyushMani Tripathi',     dept:'Engineering', type:'Casual Leave',  from:'2026-05-15', to:'2026-05-15', days:1, status:'Pending',   reason:'Personal work' },
  { id:2, name:'Aditya Prakash',    dept:'HR',          type:'Annual Leave',  from:'2026-05-20', to:'2026-05-25', days:6, status:'Pending',   reason:'Family vacation' },
  { id:3, name:'Punit Mohan',    dept:'Finance',     type:'Sick Leave',    from:'2026-04-28', to:'2026-04-29', days:2, status:'Rejected',  reason:'Medical appointment' },
  { id:4, name:'Ananya Singh',    dept:'Engineering', type:'Maternity/Paternity', from:'2026-06-01', to:'2026-06-30', days:30, status:'Approved', reason:'Paternity leave' },
];

const LEAVE_TYPES = ['Sick Leave','Casual Leave','Annual Leave','Maternity/Paternity','Emergency Leave'];
const statusColor = { Approved:'#22c55e', Pending:'#f59e0b', Rejected:'#ef4444' };
const statusBg    = { Approved:'#052e16', Pending:'#1c1400', Rejected:'#450a0a' };

export default function LeavePage() {
  const [leaves, setLeaves] = useState(SAMPLE_LEAVES);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState({ name:'', dept:'', type:'Sick Leave', from:'', to:'', reason:'' });

  const filtered = filter === 'All' ? leaves : leaves.filter(l => l.status === filter);

  const updateStatus = (id, status) => {
    setLeaves(prev => prev.map(l => l.id === id ? { ...l, status } : l));
  };

  const addLeave = (e) => {
    e.preventDefault();
    const from = new Date(form.from), to = new Date(form.to);
    const days = Math.ceil((to - from) / (1000*60*60*24)) + 1;
    setLeaves(prev => [...prev, { ...form, id: Date.now(), days, status: 'Pending' }]);
    setShowForm(false);
    setForm({ name:'', dept:'', type:'Sick Leave', from:'', to:'', reason:'' });
  };

  const counts = {
    All: leaves.length,
    Pending: leaves.filter(l=>l.status==='Pending').length,
    Approved: leaves.filter(l=>l.status==='Approved').length,
    Rejected: leaves.filter(l=>l.status==='Rejected').length,
  };

  return (
    <div>
      {/* Stats row */}
      <div style={s.statsRow}>
        {Object.entries(counts).map(([k,v]) => (
          <div key={k} style={{...s.statCard, border:`1px solid ${statusColor[k]||'#334155'}33`}}>
            <div style={{fontSize:'22px', fontWeight:'700', color: statusColor[k]||'#f1f5f9'}}>{v}</div>
            <div style={{fontSize:'12px', color:'#64748b', marginTop:'2px'}}>{k} Leaves</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={s.toolbar}>
        <div style={s.filterBtns}>
          {['All','Pending','Approved','Rejected'].map(f => (
            <button key={f} style={{...s.filterBtn, ...(filter===f?{...s.filterBtnActive, borderColor: statusColor[f]||'#6366f1', color: statusColor[f]||'#a5b4fc'}:{})}}
              onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
        <button style={s.addBtn} onClick={() => setShowForm(true)}>+ Apply Leave</button>
      </div>

      {/* Table */}
      <div style={s.card}>
        <table style={s.table}>
          <thead>
            <tr>{['Employee','Department','Leave Type','From','To','Days','Reason','Status','Actions'].map(h=>(
              <th key={h} style={s.th}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.map(l => (
              <tr key={l.id} style={s.tr}>
                <td style={s.td}><span style={s.name}>{l.name}</span></td>
                <td style={s.td}><span style={s.badge}>{l.dept}</span></td>
                <td style={s.td}>{l.type}</td>
                <td style={s.td}>{l.from}</td>
                <td style={s.td}>{l.to}</td>
                <td style={s.td}><strong style={{color:'#f1f5f9'}}>{l.days}</strong></td>
                <td style={{...s.td, maxWidth:'140px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{l.reason}</td>
                <td style={s.td}>
                  <span style={{...s.statusBadge, background: statusBg[l.status], color: statusColor[l.status]}}>
                    {l.status}
                  </span>
                </td>
                <td style={s.td}>
                  {l.status === 'Pending' && (
                    <div style={{display:'flex', gap:'4px'}}>
                      <button style={s.approveBtn} onClick={() => updateStatus(l.id, 'Approved')}>✓</button>
                      <button style={s.rejectBtn} onClick={() => updateStatus(l.id, 'Rejected')}>✕</button>
                    </div>
                  )}
                  {l.status !== 'Pending' && <span style={{color:'#475569', fontSize:'12px'}}>—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Apply Leave Modal */}
      {showForm && (
        <div style={ms.overlay}>
          <div style={ms.modal}>
            <div style={ms.header}>
              <h3 style={ms.title}>🌴 Apply for Leave</h3>
              <button onClick={() => setShowForm(false)} style={ms.closeBtn}>✕</button>
            </div>
            <form onSubmit={addLeave} style={ms.body}>
              <div style={ms.row}>
                <div style={ms.field}>
                  <label style={ms.label}>Employee Name</label>
                  <input required style={ms.input} value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="Full name" />
                </div>
                <div style={ms.field}>
                  <label style={ms.label}>Department</label>
                  <input required style={ms.input} value={form.dept} onChange={e=>setForm(p=>({...p,dept:e.target.value}))} placeholder="e.g. Engineering" />
                </div>
              </div>
              <div style={ms.field}>
                <label style={ms.label}>Leave Type</label>
                <select required style={ms.input} value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))}>
                  {LEAVE_TYPES.map(t=><option key={t}>{t}</option>)}
                </select>
              </div>
              <div style={ms.row}>
                <div style={ms.field}>
                  <label style={ms.label}>From Date</label>
                  <input required type="date" style={ms.input} value={form.from} onChange={e=>setForm(p=>({...p,from:e.target.value}))} />
                </div>
                <div style={ms.field}>
                  <label style={ms.label}>To Date</label>
                  <input required type="date" style={ms.input} value={form.to} onChange={e=>setForm(p=>({...p,to:e.target.value}))} />
                </div>
              </div>
              <div style={ms.field}>
                <label style={ms.label}>Reason</label>
                <textarea required style={{...ms.input, height:'80px', resize:'vertical'}} value={form.reason} onChange={e=>setForm(p=>({...p,reason:e.target.value}))} placeholder="Brief reason for leave..." />
              </div>
              <div style={ms.footer}>
                <button type="button" onClick={()=>setShowForm(false)} style={ms.cancelBtn}>Cancel</button>
                <button type="submit" style={ms.saveBtn}>Submit Application</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  statsRow: { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'12px', marginBottom:'20px' },
  statCard: { background:'#1e293b', borderRadius:'12px', padding:'16px', textAlign:'center' },
  toolbar: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'14px', flexWrap:'wrap', gap:'10px' },
  filterBtns: { display:'flex', gap:'6px' },
  filterBtn: { padding:'7px 14px', background:'#1e293b', border:'1px solid #334155', color:'#94a3b8', borderRadius:'7px', cursor:'pointer', fontSize:'13px' },
  filterBtnActive: { background:'#1e1b4b' },
  addBtn: { padding:'8px 16px', background:'#6366f1', border:'none', color:'#fff', borderRadius:'8px', cursor:'pointer', fontSize:'14px', fontWeight:'600' },
  card: { background:'#1e293b', borderRadius:'14px', padding:'16px', border:'1px solid #334155', overflowX:'auto' },
  table: { width:'100%', borderCollapse:'collapse', fontSize:'13px' },
  th: { textAlign:'left', padding:'8px 10px', color:'#64748b', fontWeight:'500', fontSize:'11px', borderBottom:'1px solid #334155', textTransform:'uppercase' },
  tr: { borderBottom:'1px solid #0f172a' },
  td: { padding:'10px', color:'#cbd5e1', verticalAlign:'middle' },
  name: { fontWeight:'500', color:'#f1f5f9' },
  badge: { background:'#1e1b4b', color:'#a5b4fc', padding:'2px 8px', borderRadius:'10px', fontSize:'12px' },
  statusBadge: { padding:'3px 10px', borderRadius:'10px', fontSize:'12px', fontWeight:'500' },
  approveBtn: { padding:'4px 10px', background:'#052e16', border:'1px solid #166534', color:'#22c55e', borderRadius:'6px', cursor:'pointer', fontSize:'13px' },
  rejectBtn: { padding:'4px 10px', background:'#450a0a', border:'1px solid #7f1d1d', color:'#ef4444', borderRadius:'6px', cursor:'pointer', fontSize:'13px' },
};
const ms = {
  overlay:{ position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:1000 },
  modal:{ background:'#1e293b',border:'1px solid #334155',borderRadius:'16px',width:'90%',maxWidth:'500px',maxHeight:'90vh',overflowY:'auto' },
  header:{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'20px 24px',borderBottom:'1px solid #334155' },
  title:{ margin:0,color:'#f1f5f9',fontSize:'16px',fontWeight:'600' },
  closeBtn:{ background:'none',border:'none',color:'#64748b',fontSize:'18px',cursor:'pointer' },
  body:{ padding:'24px' },
  row:{ display:'flex',gap:'14px' },
  field:{ flex:1,marginBottom:'14px' },
  label:{ display:'block',color:'#94a3b8',fontSize:'12px',marginBottom:'5px',fontWeight:'500' },
  input:{ width:'100%',padding:'9px 12px',background:'#0f172a',border:'1px solid #334155',borderRadius:'7px',color:'#f1f5f9',fontSize:'14px',outline:'none',boxSizing:'border-box',fontFamily:'inherit' },
  footer:{ display:'flex',justifyContent:'flex-end',gap:'10px',marginTop:'8px' },
  cancelBtn:{ padding:'9px 18px',background:'none',border:'1px solid #334155',color:'#94a3b8',borderRadius:'8px',cursor:'pointer',fontSize:'14px' },
  saveBtn:{ padding:'9px 20px',background:'#6366f1',border:'none',color:'#fff',borderRadius:'8px',cursor:'pointer',fontSize:'14px',fontWeight:'600' },
};
