import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users, ShieldCheck, Clock, CheckSquare,
  ArrowRight, Activity, Calendar, Vote,
  UserPlus, MapPin, BookUser, FileText, BarChart2,
  FileCheck
} from 'lucide-react';
import { api } from '../services/api';

/* ─── helpers ────────────────────────────────────────────────── */
const pad = n => String(n).padStart(2, '0');

/* Inline tricolor flag SVG so it works on every OS */
const IndiaFlag = () => (
  <svg width="26" height="18" viewBox="0 0 26 18" style={{ borderRadius: 2, flexShrink: 0, boxShadow: '0 0 0 1px rgba(0,0,0,0.12)' }}>
    <rect x="0" y="0"  width="26" height="6"  fill="#FF9933"/>
    <rect x="0" y="6"  width="26" height="6"  fill="#ffffff"/>
    <rect x="0" y="12" width="26" height="6"  fill="#138808"/>
    <circle cx="13" cy="9" r="2.6" fill="none" stroke="#000080" strokeWidth="0.6"/>
    {[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23].map(i => {
      const a = (i * 15 * Math.PI) / 180;
      return (
        <line key={i}
          x1={13 + 2.6 * Math.cos(a)} y1={9 + 2.6 * Math.sin(a)}
          x2={13 + 1.4 * Math.cos(a)} y2={9 + 1.4 * Math.sin(a)}
          stroke="#000080" strokeWidth="0.4"
        />
      );
    })}
  </svg>
);



/* Live clock */
function LiveClock() {
  const [t, setT] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setT(new Date()), 1000); return () => clearInterval(id); }, []);
  const weekday = t.toLocaleDateString('en-IN', { weekday: 'long' });
  const day = t.getDate();
  const month = t.toLocaleDateString('en-IN', { month: 'long' });
  const year = t.getFullYear();
  const hh = pad(t.getHours()), mm = pad(t.getMinutes()), ss = pad(t.getSeconds());
  return (
    <div style={{
      backgroundColor:'#fff', border:'1px solid #e2e8f0', borderRadius:12,
      padding:'14px 22px', minWidth:175, textAlign:'right',
      boxShadow:'0 2px 10px rgba(0,0,0,0.08)', flexShrink:0, position:'relative', zIndex:2,
    }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'flex-end', gap:6, marginBottom:4 }}>
        <Calendar size={13} color="#d97706"/>
        <span style={{ fontSize:12, fontWeight:700, color:'#d97706' }}>{weekday}</span>
      </div>
      <div style={{ fontSize:15, fontWeight:800, color:'#0f172a', lineHeight:1.2 }}>{day} {month} {year}</div>
      <div style={{ fontSize:20, fontWeight:800, color:'#0f172a', fontFamily:'monospace', marginTop:4, letterSpacing:'0.04em' }}>
        {hh}:{mm}:{ss} <span style={{ fontSize:11, color:'#94a3b8', fontWeight:500 }}>IST</span>
      </div>
    </div>
  );
}

/* Audit badge styles */
const BADGE = {
  APPROVED:  { bg:'#f0fdf4', color:'#15803d', border:'#bbf7d0' },
  REJECTED:  { bg:'#fef2f2', color:'#dc2626', border:'#fecaca' },
  SUBMITTED: { bg:'#eff6ff', color:'#1d4ed8', border:'#bfdbfe' },
  CREATED:   { bg:'#fdf4ff', color:'#9333ea', border:'#e9d5ff' },
  PENDING:   { bg:'#fffbeb', color:'#b45309', border:'#fde68a' },
  UPDATED:   { bg:'#ecfeff', color:'#0891b2', border:'#a5f3fc' },
};
function getBadge(action=''){
  const k = Object.keys(BADGE).find(k => action.toUpperCase().includes(k));
  return { style: BADGE[k] || { bg:'#f8fafc', color:'#64748b', border:'#e2e8f0' }, label: k || action.replace('ROLE_ASSIGNMENT_','').replace(/_/g,' ') };
}

/* ─── DASHBOARD ───────────────────────────────────────────────── */
export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats]   = useState({ employees:0, elections:0, pending:0, approved:0 });
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getEmployees({}),
      api.getElections(),
      api.getRoleAssignments('PENDING'),
      api.getRoleAssignments('APPROVED'),
      api.getAuditLogs(),
    ]).then(([empR, elecR, pendR, appR, auditR]) => {
      const empList = empR.data?.employees || empR.data || [];
      setStats({
        employees: empR.data?.total || empList.length,
        elections: (elecR.data||[]).length,
        pending:   (pendR.data||[]).length,
        approved:  (appR.data ||[]).length,
      });
      setAudits((auditR.data||[]).slice(0,5));
      setLoading(false);
    }).catch(()=>setLoading(false));
  }, []);

  const statCards = [
    { label:'Total Employees',      sub:'Active Personnel',  val:stats.employees, Icon:Users,       iconBg:'#eff6ff', iconColor:'#1d4ed8', bar:'#3b82f6', link:'/employees' },
    { label:'Elections Managed',    sub:'Ongoing Elections', val:stats.elections, Icon:ShieldCheck,  iconBg:'#f0fdf4', iconColor:'#15803d', bar:'#22c55e', link:'/elections' },
    { label:'Pending Approvals',    sub:'Requires Action',   val:stats.pending,   Icon:Clock,        iconBg:'#fff7ed', iconColor:'#ea580c', bar:'#f97316', link:'/pending'   },
    { label:'Approved Assignments', sub:'This Month',        val:stats.approved,  Icon:CheckSquare,  iconBg:'#fdf4ff', iconColor:'#9333ea', bar:'#a855f7', link:'/approved'  },
  ];

  const quickActions = [
    { label:'Create Election',  Icon:Vote,     path:'/elections',   bg:'#eff6ff', color:'#1d4ed8' },
    { label:'Assign Roles',     Icon:UserPlus, path:'/assignment',  bg:'#f0fdf4', color:'#15803d' },
    { label:'Deploy Personnel', Icon:MapPin,   path:'/deployments', bg:'#fff7ed', color:'#ea580c' },
    { label:'View Directory',   Icon:BookUser, path:'/directory',   bg:'#ecfeff', color:'#0891b2' },
    { label:'Audit Logs',       Icon:FileText, path:'/audit-logs',  bg:'#fdf4ff', color:'#9333ea' },
    { label:'Generate Reports', Icon:BarChart2,path:'/reports',     bg:'#fefce8', color:'#b45309' },
  ];

  const directives = [
    { title:'Setup workflow hierarchy', body:'First complete geographic boundaries down to office selection in the delegation wizard to load available officers.' },
    { title:'Single assignment regulation', body:'An employee can hold exactly one role per election cycle. Submitting a new assignment overrides their previous one upon approval.' },
  ];

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>

      {/* ══ 1. HERO ══════════════════════════════════════════════ */}
      <div style={{
        position:'relative', overflow:'hidden',
        background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
        border: '1px solid #bfdbfe',
        borderRadius: 16,
        padding: '32px 40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 20,
        boxShadow: '0 4px 20px rgba(0,0,0,0.02)',
      }}>
        {/* Parliament building image from public folder - styled to match target screenshot */}
        <img
          src="/parliament.png"
          alt=""
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: '30px',
            bottom: '-70px',
            height: '230%',
            width: '70%',
            opacity: 0.45,
            mixBlendMode: 'multiply',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        />

        {/* Left text */}
        <div style={{ position:'relative', zIndex:2, maxWidth:520 }}>
          {/* Micro-tricolor badge + Hindi caption */}
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', height: 10, width: 18, borderRadius: 1, overflow: 'hidden', border: '1px solid rgba(0,0,0,0.15)', flexShrink: 0 }}>
              <div style={{ height: 3.3, backgroundColor: '#ff9933' }} />
              <div style={{ height: 3.3, backgroundColor: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 2, height: 2, borderRadius: '50%', backgroundColor: '#000080' }} />
              </div>
              <div style={{ height: 3.3, backgroundColor: '#138808' }} />
            </div>
            <span style={{ fontSize:11, fontWeight:750, color:'#ea580c', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              राष्ट्रीय निर्वाचन रसद प्रबंधन पोर्टल
            </span>
          </div>
          <h1 style={{ margin:'0 0 12px', fontSize:30, fontWeight:900, color:'#1e3a8a', letterSpacing:'-0.02em', lineHeight:1.15 }}>
            National Electoral Logistics Portal
          </h1>
          <p style={{ margin:0, fontSize:13, color:'#475569', lineHeight:1.7, maxWidth:460 }}>
            Coordinate and delegate state-level electoral logistics, manage personnel directory
            profiles, approve duty deployment cards, and trace real-time audit event logs securely.
          </p>
        </div>

        {/* Right clock */}
        <LiveClock/>
      </div>

      {/* ══ 2. STAT CARDS ════════════════════════════════════════ */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14 }}>
        {statCards.map(card => {
          const { Icon } = card;
          return (
            <div key={card.label}
              style={{ backgroundColor:'#fff', border:'1px solid #e8edf5', borderRadius:14, padding:'20px 20px 0', boxShadow:'0 1px 4px rgba(0,0,0,0.04)', cursor:'pointer', transition:'all 0.2s', overflow:'hidden' }}
              onClick={()=>navigate(card.link)}
              onMouseEnter={e=>{ e.currentTarget.style.boxShadow='0 6px 20px rgba(0,0,0,0.09)'; e.currentTarget.style.transform='translateY(-2px)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.boxShadow='0 1px 4px rgba(0,0,0,0.04)'; e.currentTarget.style.transform='translateY(0)'; }}
            >
              {/* Icon + number */}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
                <div style={{ width:42, height:42, borderRadius:11, backgroundColor:card.iconBg, display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <Icon size={22} color={card.iconColor}/>
                </div>
                <span style={{ fontSize:30, fontWeight:900, color:'#0f172a', letterSpacing:'-0.03em' }}>
                  {loading ? '…' : card.val}
                </span>
              </div>
              {/* Labels */}
              <div style={{ marginBottom:12 }}>
                <div style={{ fontSize:13, fontWeight:700, color:'#1e293b', marginBottom:2 }}>{card.label}</div>
                <div style={{ fontSize:11, color:'#94a3b8' }}>{card.sub}</div>
              </div>
              {/* Colored bottom bar + link */}
              <div style={{ height:3, backgroundColor:card.bar, margin:'0 -20px', marginBottom:0 }}/>
              <div style={{ padding:'10px 0', display:'flex', justifyContent:'flex-end' }}>
                <Link to={card.link} onClick={e=>e.stopPropagation()}
                  style={{ display:'flex', alignItems:'center', gap:4, fontSize:12, fontWeight:700, color:'#64748b', textDecoration:'none' }}
                  onMouseEnter={e=>e.currentTarget.style.color='#0f172a'}
                  onMouseLeave={e=>e.currentTarget.style.color='#64748b'}
                >
                  View all <ArrowRight size={12}/>
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* ══ 3. BODY ROW ══════════════════════════════════════════ */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 370px', gap:16, alignItems:'start' }}>

        {/* ── Audit Trail ── */}
        <div style={{ backgroundColor:'#fff', border:'1px solid #e8edf5', borderRadius:14, overflow:'hidden', boxShadow:'0 1px 4px rgba(0,0,0,0.04)' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'15px 20px', borderBottom:'1px solid #f1f5f9' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <Activity size={14} color="#f59e0b"/>
              <span style={{ fontSize:11, fontWeight:800, color:'#0f172a', textTransform:'uppercase', letterSpacing:'0.08em' }}>Recent Activity Audit Trail</span>
            </div>
            <Link to="/audit-logs"
              style={{ fontSize:12, fontWeight:700, color:'#3b82f6', textDecoration:'none', display:'flex', alignItems:'center', gap:4 }}
              onMouseEnter={e=>e.currentTarget.style.color='#1d4ed8'}
              onMouseLeave={e=>e.currentTarget.style.color='#3b82f6'}
            >View All Logs <ArrowRight size={12}/></Link>
          </div>

          {loading && <div style={{ padding:32, textAlign:'center', color:'#94a3b8', fontSize:13 }}>Loading…</div>}
          {!loading && audits.length===0 && <div style={{ padding:32, textAlign:'center', color:'#94a3b8', fontSize:13 }}>No recent activity.</div>}

          {!loading && audits.map((log,i)=>{
            const { style:bs, label } = getBadge(log.action||'');
            const dt = log.created_at ? new Date(log.created_at) : null;
            const dateStr = dt ? dt.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}) : '—';
            const timeStr = dt ? `${pad(dt.getHours())}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())} ${dt.getHours()>=12?'PM':'AM'}` : '';
            return (
              <div key={log.id||i}
                style={{ display:'flex', alignItems:'flex-start', gap:14, padding:'14px 20px', borderBottom:i<audits.length-1?'1px solid #f8fafc':'none', transition:'background 0.1s' }}
                onMouseEnter={e=>e.currentTarget.style.backgroundColor='#fafbfc'}
                onMouseLeave={e=>e.currentTarget.style.backgroundColor='transparent'}
              >
                <span style={{ flexShrink:0, padding:'3px 8px', borderRadius:5, fontSize:9, fontWeight:800, letterSpacing:'0.05em', backgroundColor:bs.bg, color:bs.color, border:`1px solid ${bs.border}`, marginTop:2, textTransform:'uppercase' }}>
                  {label}
                </span>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ margin:0, fontSize:12, fontWeight:600, color:'#1e293b', lineHeight:1.5 }}>{log.details||log.description||'—'}</p>
                  <p style={{ margin:'3px 0 0', fontSize:10, color:'#94a3b8', fontFamily:'monospace' }}>
                    {dateStr} • {timeStr}{log.ip_address?` • IP: ${log.ip_address}`:''}
                  </p>
                </div>
                <div style={{ flexShrink:0, textAlign:'right' }}>
                  <div style={{ fontSize:11, fontWeight:600, color:'#334155', whiteSpace:'nowrap' }}>{dateStr}</div>
                  <div style={{ fontSize:10, color:'#94a3b8', fontFamily:'monospace', whiteSpace:'nowrap' }}>{timeStr}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Right column ── */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>

          {/* Quick Actions */}
          <div style={{ backgroundColor:'#fff', border:'1px solid #e8edf5', borderRadius:14, overflow:'hidden', boxShadow:'0 1px 4px rgba(0,0,0,0.04)' }}>
            <div style={{ padding:'14px 18px', borderBottom:'1px solid #f1f5f9' }}>
              <span style={{ fontSize:14, fontWeight:800, color:'#0f172a' }}>Quick Actions</span>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:1, backgroundColor:'#f1f5f9' }}>
              {quickActions.map(({ label,Icon,path,bg,color })=>(
                <Link key={label} to={path}
                  style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8, padding:'16px 8px', backgroundColor:'#fff', textDecoration:'none', transition:'background 0.15s', textAlign:'center' }}
                  onMouseEnter={e=>e.currentTarget.style.backgroundColor='#f8fafc'}
                  onMouseLeave={e=>e.currentTarget.style.backgroundColor='#fff'}
                >
                  <div style={{ width:36, height:36, borderRadius:10, backgroundColor:bg, display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <Icon size={17} color={color}/>
                  </div>
                  <span style={{ fontSize:11, fontWeight:700, color:'#334155', lineHeight:1.3 }}>{label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Official Directives */}
          <div style={{ backgroundColor:'#fff', border:'1px solid #e8edf5', borderRadius:14, overflow:'hidden', boxShadow:'0 1px 4px rgba(0,0,0,0.04)' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 18px', borderBottom:'1px solid #f1f5f9' }}>
              <span style={{ fontSize:14, fontWeight:800, color:'#0f172a' }}>Official Directives</span>
              <Link to="/settings"
                style={{ fontSize:11, fontWeight:700, color:'#3b82f6', textDecoration:'none', display:'flex', alignItems:'center', gap:3 }}
                onMouseEnter={e=>e.currentTarget.style.color='#1d4ed8'}
                onMouseLeave={e=>e.currentTarget.style.color='#3b82f6'}
              >View All <ArrowRight size={11}/></Link>
            </div>
            <div style={{ padding:'12px 14px', display:'flex', flexDirection:'column', gap:8 }}>
              {directives.map((d,i)=>(
                <div key={i}
                  style={{ display:'flex', gap:10, padding:'12px 14px', backgroundColor:'#f8fafc', borderRadius:10, border:'1px solid #f1f5f9', alignItems:'flex-start' }}
                >
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:12, fontWeight:700, color:'#0f172a', marginBottom:4 }}>{i+1}. {d.title}</div>
                    <div style={{ fontSize:11, color:'#64748b', lineHeight:1.5 }}>{d.body}</div>
                  </div>
                  <FileCheck size={14} color="#94a3b8" style={{ flexShrink:0, marginTop:2 }}/>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ══ 4. FOOTER ════════════════════════════════════════════ */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 4px', borderTop:'1px solid #e8edf5', flexWrap:'wrap', gap:8 }}>
        <span style={{ fontSize:11, color:'#94a3b8' }}>© 2026 State Election Commission, Tripura. All rights reserved.</span>
        <div style={{ display:'flex', gap:16, alignItems:'center' }}>
          <span style={{ fontSize:11, color:'#94a3b8' }}>Version 2.0.0</span>
          <a href="#" style={{ fontSize:11, color:'#64748b', textDecoration:'none' }}
            onMouseEnter={e=>e.currentTarget.style.color='#0f172a'} onMouseLeave={e=>e.currentTarget.style.color='#64748b'}>
            Privacy Policy
          </a>
          <a href="#" style={{ fontSize:11, color:'#64748b', textDecoration:'none' }}
            onMouseEnter={e=>e.currentTarget.style.color='#0f172a'} onMouseLeave={e=>e.currentTarget.style.color='#64748b'}>
            Terms of Use
          </a>
        </div>
      </div>

    </div>
  );
}
