import React, { useEffect, useState, useMemo } from 'react';
import { Briefcase, Search, CheckCircle2, Clock, XCircle, Filter, User } from 'lucide-react';
import { api } from '../services/api';

const STATUS_STYLE = {
  PENDING:  { bg: '#fffbeb', color: '#b45309', border: '#fde68a', label: 'Pending' },
  APPROVED: { bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0', label: 'Approved' },
  REJECTED: { bg: '#fef2f2', color: '#dc2626', border: '#fecaca', label: 'Rejected' },
};

const StatusBadge = ({ status }) => {
  const s = STATUS_STYLE[status?.toUpperCase()] || STATUS_STYLE['PENDING'];
  return (
    <span style={{
      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
      backgroundColor: s.bg, color: s.color, border: `1px solid ${s.border}`,
    }}>
      {s.label}
    </span>
  );
};

const formatDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export default function DutyDeployments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    setLoading(true);
    api.getRoleAssignments()
      .then(res => { setAssignments(res.data || []); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, []);

  const filtered = useMemo(() => {
    let list = assignments;
    if (statusFilter !== 'ALL') list = list.filter(a => a.status?.toUpperCase() === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(a =>
        (a.employee_name || '').toLowerCase().includes(q) ||
        (a.election_name || '').toLowerCase().includes(q) ||
        (a.role_name || '').toLowerCase().includes(q) ||
        (a.district_name || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [assignments, search, statusFilter]);

  const counts = {
    ALL: assignments.length,
    PENDING: assignments.filter(a => a.status?.toUpperCase() === 'PENDING').length,
    APPROVED: assignments.filter(a => a.status?.toUpperCase() === 'APPROVED').length,
    REJECTED: assignments.filter(a => a.status?.toUpperCase() === 'REJECTED').length,
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: '#fefce8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Briefcase size={22} color="#b45309" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0f172a' }}>Duty Deployments</h1>
            <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>View and manage all election duty officer assignments</p>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total', value: counts.ALL, color: '#1d4ed8', bg: '#eff6ff' },
          { label: 'Pending', value: counts.PENDING, color: '#b45309', bg: '#fffbeb' },
          { label: 'Approved', value: counts.APPROVED, color: '#15803d', bg: '#f0fdf4' },
          { label: 'Rejected', value: counts.REJECTED, color: '#dc2626', bg: '#fef2f2' },
        ].map(stat => (
          <div key={stat.label} style={{
            backgroundColor: stat.bg, borderRadius: 12, padding: '14px 18px',
            border: `1px solid ${stat.bg === '#eff6ff' ? '#bfdbfe' : stat.bg === '#fffbeb' ? '#fde68a' : stat.bg === '#f0fdf4' ? '#bbf7d0' : '#fecaca'}`,
          }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by officer, election, role, district..."
            style={{
              width: '100%', padding: '9px 12px 9px 36px', borderRadius: 10, fontSize: 13,
              border: '1.5px solid #e2e8f0', backgroundColor: '#ffffff', color: '#0f172a',
              outline: 'none', boxSizing: 'border-box',
            }}
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={{
            padding: '9px 14px', borderRadius: 10, fontSize: 13, fontWeight: 600,
            border: '1.5px solid #e2e8f0', backgroundColor: '#ffffff', color: '#334155',
            cursor: 'pointer', outline: 'none',
          }}
        >
          <option value="ALL">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Table */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: 14, border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                {['Officer', 'Election', 'Role', 'District / Location', 'Status', 'Date'].map(col => (
                  <th key={col} style={{
                    padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 700,
                    color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em',
                    whiteSpace: 'nowrap',
                  }}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>Loading assignments...</td></tr>
              )}
              {!loading && error && (
                <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: '#ef4444', fontSize: 13 }}>{error}</td></tr>
              )}
              {!loading && !error && filtered.length === 0 && (
                <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                  No duty deployments found.
                </td></tr>
              )}
              {!loading && !error && filtered.map((a, i) => (
                <tr
                  key={a.id}
                  style={{
                    borderBottom: i < filtered.length - 1 ? '1px solid #f1f5f9' : 'none',
                    backgroundColor: i % 2 === 0 ? '#ffffff' : '#fafbfc',
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f0f9ff'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = i % 2 === 0 ? '#ffffff' : '#fafbfc'}
                >
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%',
                        backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 700, color: '#1d4ed8', flexShrink: 0,
                      }}>
                        {(a.employee_name || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{a.employee_name || '—'}</div>
                        {a.employee_code && <div style={{ fontSize: 11, color: '#94a3b8' }}>{a.employee_code}</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#334155' }}>{a.election_name || '—'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#334155' }}>{a.role_name || '—'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: '#334155' }}>
                    <div>{a.district_name || '—'}</div>
                    {a.constituency_name && <div style={{ fontSize: 11, color: '#94a3b8' }}>{a.constituency_name}</div>}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <StatusBadge status={a.status} />
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: '#64748b', whiteSpace: 'nowrap' }}>
                    {formatDate(a.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length > 0 && (
          <div style={{ padding: '10px 16px', backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0', fontSize: 12, color: '#64748b' }}>
            Showing {filtered.length} of {assignments.length} deployment{assignments.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>
    </div>
  );
}
