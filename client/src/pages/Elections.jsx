import React, { useEffect, useState } from 'react';
import { 
  Vote, Calendar, CheckCircle2, Clock, AlertCircle, 
  Plus, Edit, Trash2, X, Info 
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const getElectionStatus = (election) => {
  const now = new Date();
  const start = election.start_date ? new Date(election.start_date) : null;
  const end = election.end_date ? new Date(election.end_date) : null;
  if (start && now < start) return 'UPCOMING';
  if (end && now > end) return 'COMPLETED';
  return 'ACTIVE';
};

const STATUS_MAP = {
  UPCOMING: { label: 'Upcoming', bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe', Icon: Clock },
  ACTIVE:   { label: 'Active',   bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0', Icon: CheckCircle2 },
  COMPLETED:{ label: 'Completed',bg: '#f8fafc', color: '#64748b', border: '#e2e8f0', Icon: CheckCircle2 },
};

const formatDate = (d) => {
  if (!d) return '';
  return new Date(d).toISOString().split('T')[0];
};

const displayDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
};

export default function Elections() {
  const { showToast } = useToast();
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('ALL');

  // Modal States
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    start_date: '',
    end_date: '',
    description: '',
    type: 'General Assembly',
    state: 'All India',
    year: new Date().getFullYear().toString()
  });

  const fetchElections = () => {
    setLoading(true);
    api.getElections()
      .then(res => { setElections(res.data || []); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  };

  useEffect(() => {
    fetchElections();
  }, []);

  const resetForm = () => {
    setFormData({
      name: '',
      date: '',
      start_date: '',
      end_date: '',
      description: '',
      type: 'General Assembly',
      state: 'All India',
      year: new Date().getFullYear().toString()
    });
    setIsEditing(false);
    setEditingId(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setModalOpen(true);
  };

  const handleOpenEdit = (election, e) => {
    e.stopPropagation();
    setFormData({
      name: election.name || '',
      date: formatDate(election.date),
      start_date: formatDate(election.start_date),
      end_date: formatDate(election.end_date),
      description: election.description || '',
      type: election.type || 'General Assembly',
      state: election.state || 'All India',
      year: (election.year || new Date().getFullYear()).toString()
    });
    setIsEditing(true);
    setEditingId(election.id);
    setModalOpen(true);
  };

  const handleDelete = (id, name, e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete the election: "${name}"?`)) {
      api.deleteElection(id)
        .then(() => {
          showToast('Election deleted successfully!', 'success');
          fetchElections();
          if (selected === id) setSelected(null);
        })
        .catch(err => {
          showToast(err.message || 'Failed to delete election.', 'error');
        });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name) {
      showToast('Election name is required.', 'error');
      return;
    }

    const payload = {
      ...formData,
      year: parseInt(formData.year, 10) || new Date().getFullYear()
    };

    if (isEditing) {
      api.updateElection(editingId, payload)
        .then(() => {
          showToast('Election updated successfully!', 'success');
          setModalOpen(false);
          resetForm();
          fetchElections();
        })
        .catch(err => {
          showToast(err.message || 'Failed to update election.', 'error');
        });
    } else {
      api.createElection(payload)
        .then(() => {
          showToast('Election created successfully!', 'success');
          setModalOpen(false);
          resetForm();
          fetchElections();
        })
        .catch(err => {
          showToast(err.message || 'Failed to create election.', 'error');
        });
    }
  };

  const filtered = filter === 'ALL' ? elections : elections.filter(e => getElectionStatus(e) === filter);
  const counts = {
    ALL: elections.length,
    UPCOMING: elections.filter(e => getElectionStatus(e) === 'UPCOMING').length,
    ACTIVE: elections.filter(e => getElectionStatus(e) === 'ACTIVE').length,
    COMPLETED: elections.filter(e => getElectionStatus(e) === 'COMPLETED').length,
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Vote size={22} color="#1d4ed8" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0f172a' }}>Elections Management</h1>
            <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>View and manage all scheduled elections across India</p>
          </div>
        </div>

        <button
          onClick={handleOpenCreate}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '10px 18px', backgroundColor: '#1e3a8a', color: '#fff',
            border: 'none', borderRadius: 9, fontSize: 13, fontWeight: 700,
            cursor: 'pointer', boxShadow: '0 4px 10px rgba(30,58,138,0.15)',
            transition: 'background 0.15s'
          }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#1d4ed8'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = '#1e3a8a'}
        >
          <Plus size={16} /> Create Election
        </button>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['ALL', 'UPCOMING', 'ACTIVE', 'COMPLETED'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '7px 16px', borderRadius: 20, fontSize: 12, fontWeight: 600,
              border: filter === f ? '1.5px solid #1d4ed8' : '1.5px solid #e2e8f0',
              backgroundColor: filter === f ? '#eff6ff' : '#ffffff',
              color: filter === f ? '#1d4ed8' : '#64748b',
              cursor: 'pointer', transition: 'all 0.15s',
            }}
          >
            {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()} ({counts[f]})
          </button>
        ))}
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: 60, color: '#64748b' }}>
          <Clock size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
          <p>Loading elections...</p>
        </div>
      )}

      {!loading && error && (
        <div style={{ textAlign: 'center', padding: 60, color: '#ef4444' }}>
          <AlertCircle size={32} style={{ marginBottom: 12 }} />
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>
          <Vote size={36} style={{ marginBottom: 12, opacity: 0.3 }} />
          <p style={{ fontSize: 15, fontWeight: 600 }}>No elections found</p>
          <p style={{ fontSize: 13 }}>No elections match the selected filter.</p>
        </div>
      )}

      {/* Grid */}
      {!loading && !error && filtered.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {filtered.map(election => {
            const status = getElectionStatus(election);
            const s = STATUS_MAP[status];
            const isOpen = selected === election.id;
            return (
              <div
                key={election.id}
                style={{
                  backgroundColor: '#ffffff',
                  border: isOpen ? '1.5px solid #1d4ed8' : '1px solid #e2e8f0',
                  borderRadius: 14,
                  overflow: 'hidden',
                  boxShadow: isOpen ? '0 4px 20px rgba(29,78,216,0.1)' : '0 1px 4px rgba(0,0,0,0.04)',
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                }}
                onClick={() => setSelected(isOpen ? null : election.id)}
              >
                {/* Top color bar */}
                <div style={{
                  height: 4,
                  backgroundColor: status === 'ACTIVE' ? '#22c55e' : status === 'UPCOMING' ? '#3b82f6' : '#94a3b8',
                }} />

                <div style={{ padding: 20 }}>
                  {/* Status badge & Actions */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                      backgroundColor: s.bg, color: s.color, border: `1px solid ${s.border}`,
                    }}>
                      <s.Icon size={10} /> {s.label}
                    </span>

                    {/* Card Actions */}
                    <div style={{ display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
                      <button
                        onClick={(e) => handleOpenEdit(election, e)}
                        style={{
                          background: 'none', border: 'none', color: '#64748b', cursor: 'pointer',
                          padding: 5, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                        title="Edit Election"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={(e) => handleDelete(election.id, election.name, e)}
                        style={{
                          background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer',
                          padding: 5, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#fef2f2'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                        title="Delete Election"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <h3 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700, color: '#0f172a', lineHeight: 1.3 }}>
                    {election.name}
                  </h3>

                  {election.description && (
                    <p style={{ margin: '0 0 12px', fontSize: 12, color: '#64748b', lineHeight: 1.5 }}>
                      {election.description}
                    </p>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {election.start_date && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#64748b' }}>
                        <Calendar size={12} color="#94a3b8" />
                        <span>Start: <b style={{ color: '#334155' }}>{displayDate(election.start_date)}</b></span>
                      </div>
                    )}
                    {election.end_date && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#64748b' }}>
                        <Calendar size={12} color="#94a3b8" />
                        <span>End: <b style={{ color: '#334155' }}>{displayDate(election.end_date)}</b></span>
                      </div>
                    )}
                    {election.date && !election.start_date && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#64748b' }}>
                        <Calendar size={12} color="#94a3b8" />
                        <span>Date: <b style={{ color: '#334155' }}>{displayDate(election.date)}</b></span>
                      </div>
                    )}
                  </div>

                  {/* Expandable detail */}
                  {isOpen && (
                    <div style={{
                      marginTop: 14, paddingTop: 14, borderTop: '1px solid #f1f5f9',
                    }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        {election.type && (
                          <div style={{ backgroundColor: '#f8fafc', borderRadius: 8, padding: '8px 12px' }}>
                            <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 700, marginBottom: 2 }}>TYPE</div>
                            <div style={{ fontSize: 13, color: '#334155', fontWeight: 600 }}>{election.type}</div>
                          </div>
                        )}
                        {election.state && (
                          <div style={{ backgroundColor: '#f8fafc', borderRadius: 8, padding: '8px 12px' }}>
                            <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 700, marginBottom: 2 }}>STATE</div>
                            <div style={{ fontSize: 13, color: '#334155', fontWeight: 600 }}>{election.state}</div>
                          </div>
                        )}
                        {election.year && (
                          <div style={{ backgroundColor: '#f8fafc', borderRadius: 8, padding: '8px 12px' }}>
                            <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 700, marginBottom: 2 }}>YEAR</div>
                            <div style={{ fontSize: 13, color: '#334155', fontWeight: 600 }}>{election.year}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE/EDIT DIALOG MODAL */}
      {modalOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          backgroundColor: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
        }}>
          <div
            style={{
              backgroundColor: '#ffffff', borderRadius: 16, width: '100%', maxWidth: 520,
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
              overflow: 'hidden', animation: 'scaleUp 0.15s ease-out'
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Vote size={18} color="#1d4ed8" />
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0f172a' }}>
                  {isEditing ? 'Edit Election Details' : 'Create New Election'}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#64748b', display: 'flex' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit}>
              <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14, maxHeight: '70vh', overflowY: 'auto' }}>
                
                {/* Election Name */}
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>
                    Election Name <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text" required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Lok Sabha Elections 2026"
                    style={{ width: '100%', padding: '10px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {/* Type */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Election Type</label>
                    <select
                      value={formData.type}
                      onChange={e => setFormData({ ...formData, type: e.target.value })}
                      style={{ width: '100%', padding: '10px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', backgroundColor: '#fff', boxSizing: 'border-box' }}
                    >
                      <option value="General Assembly">General Assembly</option>
                      <option value="Parliamentary">Parliamentary</option>
                      <option value="By-Election">By-Election</option>
                      <option value="Local Bodies">Local Bodies</option>
                    </select>
                  </div>

                  {/* Year */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Year</label>
                    <input
                      type="number"
                      value={formData.year}
                      onChange={e => setFormData({ ...formData, year: e.target.value })}
                      style={{ width: '100%', padding: '10px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {/* State */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>State/UT Scope</label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={e => setFormData({ ...formData, state: e.target.value })}
                      placeholder="e.g. West Bengal"
                      style={{ width: '100%', padding: '10px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>

                  {/* Main Election Date */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Election Date <span style={{ color: '#ef4444' }}>*</span></label>
                    <input
                      type="date" required
                      value={formData.date}
                      onChange={e => setFormData({ ...formData, date: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {/* Start Date */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Phase Start Date</label>
                    <input
                      type="date"
                      value={formData.start_date}
                      onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>

                  {/* End Date */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Phase End Date</label>
                    <input
                      type="date"
                      value={formData.end_date}
                      onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Description / Notes</label>
                  <textarea
                    rows="3"
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Provide description or notification references..."
                    style={{ width: '100%', padding: '10px 12px', fontSize: 13, border: '1.5px solid #e2e8f0', borderRadius: 8, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', resize: 'vertical' }}
                  />
                </div>

              </div>

              {/* Modal Footer */}
              <div style={{ padding: '16px 24px', backgroundColor: '#f8fafc', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{
                    padding: '9px 16px', borderRadius: 8, border: '1.5px solid #e2e8f0',
                    backgroundColor: '#fff', color: '#475569', fontSize: 13, fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '9px 20px', borderRadius: 8, border: 'none',
                    backgroundColor: '#1e3a8a', color: '#fff', fontSize: 13, fontWeight: 700,
                    cursor: 'pointer'
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#1d4ed8'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#1e3a8a'}
                >
                  {isEditing ? 'Save Changes' : 'Create Election'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
