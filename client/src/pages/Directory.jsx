import React, { useEffect, useState, useMemo } from 'react';
import { BookUser, Search, MapPin, Building2, Briefcase, User } from 'lucide-react';
import { api } from '../services/api';

const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : parts[0].slice(0, 2).toUpperCase();
};

const AVATAR_COLORS = [
  ['#eff6ff', '#1d4ed8'], ['#f0fdf4', '#15803d'], ['#fefce8', '#b45309'],
  ['#fdf4ff', '#9333ea'], ['#fff1f2', '#be123c'], ['#ecfeff', '#0891b2'],
];

export default function Directory() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    api.getEmployees({ limit: 1000 })
      .then(res => {
        const list = res.employees || [];
        setEmployees(list);
        setLoading(false);
      })
      .catch(e => { setError(e.message); setLoading(false); });
  }, []);

  const districts = useMemo(() => {
    const set = new Set(employees.map(e => e.district_name).filter(Boolean));
    return Array.from(set).sort();
  }, [employees]);

  const departments = useMemo(() => {
    const set = new Set(employees.map(e => e.department_name || e.department).filter(Boolean));
    return Array.from(set).sort();
  }, [employees]);

  const filtered = useMemo(() => {
    let list = employees;
    if (districtFilter) list = list.filter(e => e.district_name === districtFilter);
    if (departmentFilter) list = list.filter(e => (e.department_name || e.department) === departmentFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(e =>
        (e.name || '').toLowerCase().includes(q) ||
        (e.designation || '').toLowerCase().includes(q) ||
        (e.code || '').toLowerCase().includes(q) ||
        (e.office_name || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [employees, search, districtFilter, departmentFilter]);

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: '#ecfeff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookUser size={22} color="#0891b2" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0f172a' }}>Government Personnel Directory</h1>
            <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>Browse all registered government officers and officials</p>
          </div>
        </div>
        <div style={{ marginTop: 6, fontSize: 13, color: '#94a3b8' }}>
          {filtered.length} of {employees.length} personnel
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '2', minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, designation, code, office..."
            style={{
              width: '100%', padding: '9px 12px 9px 36px', borderRadius: 10, fontSize: 13,
              border: '1.5px solid #e2e8f0', backgroundColor: '#ffffff', color: '#0f172a',
              outline: 'none', boxSizing: 'border-box',
            }}
          />
        </div>
        <select
          value={districtFilter}
          onChange={e => setDistrictFilter(e.target.value)}
          style={{ padding: '9px 14px', borderRadius: 10, fontSize: 13, border: '1.5px solid #e2e8f0', backgroundColor: '#ffffff', color: '#334155', cursor: 'pointer', outline: 'none' }}
        >
          <option value="">All Districts</option>
          {districts.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select
          value={departmentFilter}
          onChange={e => setDepartmentFilter(e.target.value)}
          style={{ padding: '9px 14px', borderRadius: 10, fontSize: 13, border: '1.5px solid #e2e8f0', backgroundColor: '#ffffff', color: '#334155', cursor: 'pointer', outline: 'none' }}
        >
          <option value="">All Departments</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: 60, color: '#64748b' }}>
          <User size={36} style={{ marginBottom: 12, opacity: 0.3 }} />
          <p>Loading personnel directory...</p>
        </div>
      )}

      {!loading && error && (
        <div style={{ textAlign: 'center', padding: 60, color: '#ef4444' }}>
          <p>Failed to load directory: {error}</p>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>
          <BookUser size={36} style={{ marginBottom: 12, opacity: 0.3 }} />
          <p style={{ fontSize: 15, fontWeight: 600 }}>No personnel found</p>
          <p style={{ fontSize: 13 }}>Try adjusting your search or filters.</p>
        </div>
      )}

      {/* Cards Grid */}
      {!loading && !error && filtered.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {filtered.map((emp, i) => {
            const [bg, fg] = AVATAR_COLORS[i % AVATAR_COLORS.length];
            return (
              <div
                key={emp.id}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e8edf5',
                  borderRadius: 14,
                  padding: 18,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                  transition: 'all 0.2s',
                  cursor: 'default',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.09)'; e.currentTarget.style.borderColor = '#bfdbfe'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.04)'; e.currentTarget.style.borderColor = '#e8edf5'; }}
              >
                {/* Avatar + Name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: '50%',
                    backgroundColor: bg, color: fg,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, fontWeight: 800, flexShrink: 0,
                    border: `2px solid ${fg}30`,
                  }}>
                    {getInitials(emp.name)}
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {emp.name}
                    </div>
                    {emp.code && (
                      <div style={{ fontSize: 10, color: '#94a3b8', fontFamily: 'monospace', fontWeight: 600 }}>{emp.code}</div>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {emp.designation && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569' }}>
                      <Briefcase size={12} color="#94a3b8" style={{ flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{emp.designation}</span>
                    </div>
                  )}
                  {(emp.department_name || emp.department) && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569' }}>
                      <Building2 size={12} color="#94a3b8" style={{ flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{emp.department_name || emp.department}</span>
                    </div>
                  )}
                  {emp.office_name && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569' }}>
                      <Building2 size={12} color="#94a3b8" style={{ flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{emp.office_name}</span>
                    </div>
                  )}
                  {emp.district_name && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569' }}>
                      <MapPin size={12} color="#94a3b8" style={{ flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{emp.district_name}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
