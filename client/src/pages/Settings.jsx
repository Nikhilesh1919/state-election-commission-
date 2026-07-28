import React, { useEffect, useState } from 'react';
import { 
  Settings as SettingsIcon, Database, Cpu, Plus, Edit, Trash2, X, Info, 
  MapPin, Building, ShieldAlert, Award, Grid, ListCollapse, List, Building2, ClipboardList
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const TABS = [
  { id: 'health',         label: 'System Health',     icon: Cpu },
  { id: 'roles',          label: 'Election Roles',    icon: Award },
  { id: 'districts',      label: 'Districts',         icon: MapPin },
  { id: 'subdivisions',   label: 'Subdivisions',      icon: Grid },
  { id: 'constituencies', label: 'Constituencies',    icon: ListCollapse },
  { id: 'departments',    label: 'Gov Departments',   icon: Building },
  { id: 'organisations',  label: 'Organisations',     icon: Building2 },
  { id: 'offices',        label: 'Local Offices',     icon: ClipboardList },
];

export const Settings = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('health');
  
  // Health
  const [healthData, setHealthData] = useState(null);
  const [loadingHealth, setLoadingHealth] = useState(false);

  // List Data
  const [listData, setListData] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  // Dropdown dependency options
  const [districts, setDistricts] = useState([]);
  const [subdivisions, setSubdivisions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [organisations, setOrganisations] = useState([]);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    state: 'All India',
    district_id: '',
    subdivision_id: '',
    department_id: '',
    organisation_id: ''
  });

  const checkHealth = () => {
    setLoadingHealth(true);
    api.getHealth()
      .then(res => {
        setHealthData({
          status: res.status || 'UP',
          mode: res.mode || 'UNKNOWN',
          timestamp: res.timestamp ? new Date(res.timestamp) : new Date()
        });
      })
      .catch(() => {
        setHealthData({ status: 'DOWN', mode: 'UNKNOWN', timestamp: new Date() });
      })
      .finally(() => setLoadingHealth(false));
  };

  const fetchDependencies = () => {
    Promise.all([
      api.getMasterData('districts').catch(()=>({data:[]})),
      api.getMasterData('subdivisions').catch(()=>({data:[]})),
      api.getMasterData('departments').catch(()=>({data:[]})),
      api.getMasterData('organisations').catch(()=>({data:[]})),
    ]).then(([distRes, subRes, deptRes, orgRes]) => {
      setDistricts(distRes.data || []);
      setSubdivisions(subRes.data || []);
      setDepartments(deptRes.data || []);
      setOrganisations(orgRes.data || []);
    });
  };

  const fetchTabList = () => {
    if (activeTab === 'health') return;
    setLoadingList(true);
    api.getMasterData(activeTab)
      .then(res => {
        setListData(res.data || []);
        setLoadingList(false);
      })
      .catch(() => {
        showToast(`Failed to load data for ${activeTab}`, 'error');
        setLoadingList(false);
      });
  };

  useEffect(() => {
    if (activeTab === 'health') {
      checkHealth();
    } else {
      fetchTabList();
      fetchDependencies();
    }
  }, [activeTab]);

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      state: 'All India',
      district_id: '',
      subdivision_id: '',
      department_id: '',
      organisation_id: ''
    });
    setIsEditing(false);
    setEditingId(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setFormData({
      name: item.name || '',
      description: item.description || '',
      state: item.state || 'All India',
      district_id: item.district_id || '',
      subdivision_id: item.subdivision_id || '',
      department_id: item.department_id || '',
      organisation_id: item.organisation_id || ''
    });
    setEditingId(item.id);
    setIsEditing(true);
    setModalOpen(true);
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}" from ${activeTab}?`)) {
      api.deleteMasterData(activeTab, id)
        .then(() => {
          showToast('Entry deleted successfully.', 'success');
          fetchTabList();
        })
        .catch(err => showToast(err.message || 'Deletion failed.', 'error'));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name) {
      showToast('Name is required.', 'error');
      return;
    }

    const payload = {};
    TABS.find(t => t.id === activeTab).icon; // dummy

    // Populate payload based on tab
    payload.name = formData.name;
    if (activeTab === 'roles') payload.description = formData.description;
    if (activeTab === 'districts') payload.state = formData.state;
    if (activeTab === 'subdivisions') payload.district_id = formData.district_id;
    if (activeTab === 'constituencies') payload.subdivision_id = formData.subdivision_id;
    if (activeTab === 'organisations') payload.department_id = formData.department_id;
    if (activeTab === 'offices') {
      payload.organisation_id = formData.organisation_id;
      payload.district_id = formData.district_id;
    }

    if (isEditing) {
      api.updateMasterData(activeTab, editingId, payload)
        .then(() => {
          showToast('Updated successfully.', 'success');
          setModalOpen(false);
          fetchTabList();
        })
        .catch(err => showToast(err.message || 'Update failed.', 'error'));
    } else {
      api.createMasterData(activeTab, payload)
        .then(() => {
          showToast('Created successfully.', 'success');
          setModalOpen(false);
          fetchTabList();
        })
        .catch(err => showToast(err.message || 'Creation failed.', 'error'));
    }
  };

  // Helper getters for parent names
  const getDistrictName = id => districts.find(d => d.id === parseInt(id))?.name || `District #${id}`;
  const getSubdivisionName = id => subdivisions.find(s => s.id === parseInt(id))?.name || `Subdivision #${id}`;
  const getDeptName = id => departments.find(d => d.id === parseInt(id))?.name || `Department #${id}`;
  const getOrgName = id => organisations.find(o => o.id === parseInt(id))?.name || `Organisation #${id}`;

  return (
    <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>

      {/* ── Tab Sidebar ── */}
      <div style={{
        width: 240, backgroundColor: '#ffffff', borderRadius: 14, border: '1px solid #e8edf5',
        overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)', flexShrink: 0
      }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 8 }}>
          <SettingsIcon size={16} color="#475569" />
          <span style={{ fontWeight: 800, fontSize: 13, color: '#1e293b', uppercase: true, letterSpacing: '0.04em' }}>Settings Console</span>
        </div>
        <div style={{ padding: 8 }}>
          {TABS.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                  padding: '10px 14px', border: 'none', borderRadius: 8, fontSize: 12.5,
                  fontWeight: active ? 700 : 500, cursor: 'pointer', textAlign: 'left',
                  backgroundColor: active ? '#eff6ff' : 'transparent',
                  color: active ? '#1e3a8a' : '#475569',
                  transition: 'all 0.15s'
                }}
                onMouseEnter={e => { if(!active) e.currentTarget.style.backgroundColor = '#f8fafc'; }}
                onMouseLeave={e => { if(!active) e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <Icon size={15} color={active ? '#1d4ed8' : '#94a3b8'} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Main Content Console ── */}
      <div style={{ flex: 1, backgroundColor: '#ffffff', borderRadius: 14, border: '1px solid #e8edf5', boxShadow: '0 1px 4px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
        
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0f172a' }}>
              {TABS.find(t => t.id === activeTab)?.label}
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#64748b' }}>
              {activeTab === 'health' ? 'System backend, database connectivity, and mock state' : `Create, update, and manage official system ${activeTab} data.`}
            </p>
          </div>

          {activeTab !== 'health' && (
            <button
              onClick={handleOpenCreate}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px',
                backgroundColor: '#1e3a8a', color: '#fff', border: 'none', borderRadius: 8,
                fontSize: 12, fontWeight: 700, cursor: 'pointer'
              }}
            >
              <Plus size={14} /> Add New
            </button>
          )}
        </div>

        {/* ── HEALTH TAB VIEW ── */}
        {activeTab === 'health' && (
          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              
              {/* DB Status */}
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 18 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <Database size={16} color="#1d4ed8" />
                  <span style={{ fontWeight: 700, fontSize: 12.5, color: '#334155' }}>Database Configuration</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span style={{ color: '#64748b' }}>Environment Mode</span>
                    <span style={{ fontWeight: 700, padding: '2px 8px', borderRadius: 5, backgroundColor: healthData?.mode === 'MOCK' ? '#fff7ed' : '#f0fdf4', color: healthData?.mode === 'MOCK' ? '#c2410c' : '#166534', border: '1.5px solid' }}>
                      {healthData?.mode === 'MOCK' ? 'MOCK SANDBOX' : 'POSTGRESQL ACTIVE'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span style={{ color: '#64748b' }}>Backend Link</span>
                    <span style={{ fontWeight: 750, color: healthData?.status === 'UP' ? '#15803d' : '#ef4444' }}>
                      {loadingHealth ? 'CHECKING...' : healthData?.status === 'UP' ? 'CONNECTED (PORT 5000)' : 'OFFLINE'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action directives */}
              <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 18, display: 'flex', gap: 10, alignItems: 'flex-start', backgroundColor: '#f8fafc' }}>
                <Info size={16} color="#6366f1" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>Note on Mode Switching</div>
                  <p style={{ margin: 0, fontSize: 11.5, color: '#64748b', lineHeight: 1.6 }}>
                    This platform dynamically toggles between real DB queries and mock JSON storage based on the <code>USE_MOCK_DATA</code> environment variable in your server <code>.env</code> file.
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ── GENERAL MASTER DATA TAB VIEW ── */}
        {activeTab !== 'health' && (
          <div style={{ padding: 16 }}>
            {loadingList ? (
              <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8', fontSize: 13 }}>Loading...</div>
            ) : listData.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8', fontSize: 13 }}>No entries found. Click "Add New" to create one.</div>
            ) : (
              <div style={{ border: '1px solid #e8edf5', borderRadius: 10, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e8edf5' }}>
                    <tr>
                      <th style={{ padding: '10px 14px', width: 60, textAlign: 'left', color: '#475569', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>ID</th>
                      <th style={{ padding: '10px 14px', textAlign: 'left', color: '#475569', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Name</th>
                      
                      {/* Contextual Headers */}
                      {activeTab === 'roles' && <th style={{ padding: '10px 14px', textAlign: 'left', color: '#475569', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Description</th>}
                      {activeTab === 'districts' && <th style={{ padding: '10px 14px', textAlign: 'left', color: '#475569', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>State</th>}
                      {activeTab === 'subdivisions' && <th style={{ padding: '10px 14px', textAlign: 'left', color: '#475569', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Parent District</th>}
                      {activeTab === 'constituencies' && <th style={{ padding: '10px 14px', textAlign: 'left', color: '#475569', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Parent Subdivision</th>}
                      {activeTab === 'organisations' && <th style={{ padding: '10px 14px', textAlign: 'left', color: '#475569', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Department</th>}
                      {activeTab === 'offices' && (
                        <>
                          <th style={{ padding: '10px 14px', textAlign: 'left', color: '#475569', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Organisation</th>
                          <th style={{ padding: '10px 14px', textAlign: 'left', color: '#475569', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>District Location</th>
                        </>
                      )}

                      <th style={{ padding: '10px 14px', width: 100, textAlign: 'right', color: '#475569', fontSize: 11, fontWeight: 700, textTransform: 'uppercase' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listData.map((item, i) => (
                      <tr
                        key={item.id || i}
                        style={{ borderBottom: i < listData.length - 1 ? '1px solid #f1f5f9' : 'none' }}
                      >
                        <td style={{ padding: '10px 14px', color: '#94a3b8', fontFamily: 'monospace' }}>#{item.id}</td>
                        <td style={{ padding: '10px 14px', fontWeight: 600, color: '#0f172a' }}>{item.name}</td>
                        
                        {/* Contextual values */}
                        {activeTab === 'roles' && <td style={{ padding: '10px 14px', color: '#475569' }}>{item.description || '—'}</td>}
                        {activeTab === 'districts' && <td style={{ padding: '10px 14px', color: '#475569' }}>{item.state || '—'}</td>}
                        {activeTab === 'subdivisions' && <td style={{ padding: '10px 14px', color: '#0f172a', fontWeight: 650 }}>{getDistrictName(item.district_id)}</td>}
                        {activeTab === 'constituencies' && <td style={{ padding: '10px 14px', color: '#0f172a', fontWeight: 650 }}>{getSubdivisionName(item.subdivision_id)}</td>}
                        {activeTab === 'organisations' && <td style={{ padding: '10px 14px', color: '#0f172a', fontWeight: 650 }}>{getDeptName(item.department_id)}</td>}
                        {activeTab === 'offices' && (
                          <>
                            <td style={{ padding: '10px 14px', color: '#0f172a', fontWeight: 650 }}>{getOrgName(item.organisation_id)}</td>
                            <td style={{ padding: '10px 14px', color: '#475569' }}>{getDistrictName(item.district_id)}</td>
                          </>
                        )}

                        {/* Edit/Delete Actions */}
                        <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            <button
                              onClick={() => handleOpenEdit(item)}
                              style={{ border: 'none', background: 'none', color: '#475569', cursor: 'pointer', padding: 4 }}
                              title="Edit Entry"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => handleDelete(item.id, item.name)}
                              style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', padding: 4 }}
                              title="Delete Entry"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>

      {/* CREATE/EDIT MODAL DIALOG */}
      {modalOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          backgroundColor: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(3px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
        }}>
          <div style={{
            backgroundColor: '#ffffff', borderRadius: 14, width: '100%', maxWidth: 440,
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
            overflow: 'hidden'
          }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ fontWeight: 800, fontSize: 14, color: '#0f172a' }}>
                {isEditing ? 'Edit Configuration' : 'Create New Configuration'}
              </span>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={16} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                
                {/* Name */}
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Name / Label</label>
                  <input
                    type="text" required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Presiding Officer, West Bengal, office name"
                    style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                {/* TAB DEPENDENT DYNAMIC FIELDS */}

                {/* Role Description */}
                {activeTab === 'roles' && (
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Description</label>
                    <textarea
                      rows="3"
                      value={formData.description}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Duties, scopes, and guidelines..."
                      style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }}
                    />
                  </div>
                )}

                {/* District State */}
                {activeTab === 'districts' && (
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>State</label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={e => setFormData({ ...formData, state: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>
                )}

                {/* Subdivision -> District Selector */}
                {activeTab === 'subdivisions' && (
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Parent District</label>
                    <select
                      value={formData.district_id} required
                      onChange={e => setFormData({ ...formData, district_id: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', boxSizing: 'border-box', backgroundColor: '#fff' }}
                    >
                      <option value="">-- Choose District --</option>
                      {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                )}

                {/* Constituency -> Subdivision Selector */}
                {activeTab === 'constituencies' && (
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Parent Subdivision</label>
                    <select
                      value={formData.subdivision_id} required
                      onChange={e => setFormData({ ...formData, subdivision_id: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', boxSizing: 'border-box', backgroundColor: '#fff' }}
                    >
                      <option value="">-- Choose Subdivision --</option>
                      {subdivisions.map(s => <option key={s.id} value={s.id}>{s.name} ({getDistrictName(s.district_id)})</option>)}
                    </select>
                  </div>
                )}

                {/* Organisation -> Department Selector */}
                {activeTab === 'organisations' && (
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Government Department</label>
                    <select
                      value={formData.department_id} required
                      onChange={e => setFormData({ ...formData, department_id: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', boxSizing: 'border-box', backgroundColor: '#fff' }}
                    >
                      <option value="">-- Choose Department --</option>
                      {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                )}

                {/* Office -> Organisation + District Selectors */}
                {activeTab === 'offices' && (
                  <>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Parent Organisation</label>
                      <select
                        value={formData.organisation_id} required
                        onChange={e => setFormData({ ...formData, organisation_id: e.target.value })}
                        style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', boxSizing: 'border-box', backgroundColor: '#fff' }}
                      >
                        <option value="">-- Choose Organisation --</option>
                        {organisations.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>District Location</label>
                      <select
                        value={formData.district_id} required
                        onChange={e => setFormData({ ...formData, district_id: e.target.value })}
                        style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', boxSizing: 'border-box', backgroundColor: '#fff' }}
                      >
                        <option value="">-- Choose District --</option>
                        {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    </div>
                  </>
                )}

              </div>

              {/* Footer */}
              <div style={{ padding: '12px 20px', backgroundColor: '#f8fafc', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{ padding: '8px 14px', border: '1.5px solid #e2e8f0', backgroundColor: '#fff', borderRadius: 8, color: '#475569', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 16px', border: 'none', backgroundColor: '#1e3a8a', borderRadius: 8, color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Settings;
