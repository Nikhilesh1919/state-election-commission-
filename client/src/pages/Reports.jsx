import React, { useEffect, useState } from 'react';
import { BarChart2, Users, Vote, Clock, CheckCircle2, FileText, TrendingUp, Activity } from 'lucide-react';
import { api } from '../services/api';

const formatDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const StatCard = ({ icon: Icon, label, value, color, bg, border }) => (
  <div style={{
    backgroundColor: '#ffffff', borderRadius: 14, padding: '20px 22px',
    border: `1px solid ${border || '#e2e8f0'}`,
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', gap: 16,
  }}>
    <div style={{ width: 50, height: 50, borderRadius: 14, backgroundColor: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Icon size={24} color={color} />
    </div>
    <div>
      <div style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>{value ?? '—'}</div>
      <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600, marginTop: 4 }}>{label}</div>
    </div>
  </div>
);

export default function Reports() {
  const [data, setData] = useState(null);
  const [employees, setEmployees] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      api.getReportsSummary(),
      api.getEmployees({ limit: 1 }),
    ])
      .then(([summary, empRes]) => {
        setData(summary.data);
        setEmployees(empRes.data?.total || empRes.data?.length || 0);
        setLoading(false);
      })
      .catch(e => { setError(e.message); setLoading(false); });
  }, []);

  if (loading) return (
    <div style={{ textAlign: 'center', padding: 80, color: '#64748b' }}>
      <Activity size={36} style={{ marginBottom: 12, opacity: 0.3 }} />
      <p>Loading reports...</p>
    </div>
  );

  if (error) return (
    <div style={{ textAlign: 'center', padding: 80, color: '#ef4444' }}>
      <p>Failed to load reports: {error}</p>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: '#fdf4ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BarChart2 size={22} color="#9333ea" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0f172a' }}>Reports & Analytics</h1>
            <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>System-wide statistics and recent activity overview</p>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14, marginBottom: 28 }}>
        <StatCard icon={Users} label="Total Employees" value={employees} color="#1d4ed8" bg="#eff6ff" border="#bfdbfe" />
        <StatCard icon={Vote} label="Total Elections" value={data?.totalElections} color="#9333ea" bg="#fdf4ff" border="#e9d5ff" />
        <StatCard icon={Clock} label="Pending Approvals" value={data?.pendingAssignments} color="#b45309" bg="#fffbeb" border="#fde68a" />
        <StatCard icon={CheckCircle2} label="Approved Roles" value={data?.approvedAssignments} color="#15803d" bg="#f0fdf4" border="#bbf7d0" />
        <StatCard icon={FileText} label="Total Audit Events" value={data?.totalAuditEvents} color="#0891b2" bg="#ecfeff" border="#a5f3fc" />
        <StatCard icon={TrendingUp} label="Total Deployments" value={data?.totalAssignments} color="#be185d" bg="#fdf2f8" border="#f9a8d4" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

        {/* Elections breakdown */}
        <div style={{ backgroundColor: '#ffffff', borderRadius: 14, border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Vote size={16} color="#9333ea" />
            <span style={{ fontWeight: 700, color: '#0f172a', fontSize: 14 }}>Elections Breakdown</span>
          </div>
          <div style={{ padding: 8 }}>
            {(data?.elections || []).length === 0 && (
              <p style={{ textAlign: 'center', color: '#94a3b8', padding: 20, fontSize: 13 }}>No elections found</p>
            )}
            {(data?.elections || []).map(e => (
              <div key={e.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 12px', borderRadius: 8, marginBottom: 2,
              }}
                onMouseEnter={ev => ev.currentTarget.style.backgroundColor = '#f8fafc'}
                onMouseLeave={ev => ev.currentTarget.style.backgroundColor = 'transparent'}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{e.name}</div>
                  {(e.year || e.date) && (
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>{e.year || new Date(e.date).getFullYear()}</div>
                  )}
                </div>
                <span style={{
                  fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
                  backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe'
                }}>Election #{e.id}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent audit logs */}
        <div style={{ backgroundColor: '#ffffff', borderRadius: 14, border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Activity size={16} color="#0891b2" />
            <span style={{ fontWeight: 700, color: '#0f172a', fontSize: 14 }}>Recent Activity</span>
          </div>
          <div style={{ overflowY: 'auto', maxHeight: 400 }}>
            {(data?.recentAuditLogs || []).length === 0 && (
              <p style={{ textAlign: 'center', color: '#94a3b8', padding: 20, fontSize: 13 }}>No activity found</p>
            )}
            {(data?.recentAuditLogs || []).map((log, i) => (
              <div key={log.id || i} style={{
                padding: '11px 16px',
                borderBottom: i < (data?.recentAuditLogs?.length || 0) - 1 ? '1px solid #f1f5f9' : 'none',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>{log.action || log.event || '—'}</div>
                    {log.description && <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{log.description}</div>}
                    {log.user_name && <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>By: {log.user_name}</div>}
                  </div>
                  <div style={{ fontSize: 10, color: '#94a3b8', whiteSpace: 'nowrap', flexShrink: 0 }}>
                    {formatDate(log.created_at || log.timestamp)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
