import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check, ChevronRight, ChevronLeft,
  MapPin, Building, Users, FileCheck,
  CheckCircle2, Search, ArrowUpDown,
  UserCheck, Calendar, UserCog, Info
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

/* ─── Inline SVG ballot-box icon (matches screenshot top-left of card) ─── */
const BallotIcon = () => (
  <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
    <rect x="4" y="10" width="28" height="22" rx="3" fill="#e0e7ff" stroke="#6366f1" strokeWidth="1.5"/>
    <rect x="4" y="6" width="28" height="7" rx="2" fill="#6366f1"/>
    <rect x="14" y="3" width="8" height="5" rx="1.5" fill="#4f46e5"/>
    <line x1="10" y1="19" x2="26" y2="19" stroke="#818cf8" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="10" y1="24" x2="22" y2="24" stroke="#818cf8" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

/* ─── Parliament + ballot illustration (right side of step card) ─── */
const ParliamentIllustration = () => (
  <svg width="220" height="160" viewBox="0 0 220 160" fill="none" style={{ position:'absolute', right:0, bottom:0, opacity:0.18, pointerEvents:'none' }}>
    {/* Building base */}
    <rect x="20" y="90" width="180" height="70" rx="2" fill="#6366f1"/>
    {/* Windows */}
    {[0,1,2,3,4,5,6,7,8].map(i=><rect key={i} x={26+i*18} y={100} width="10" height="14" rx="1" fill="#c7d2fe"/>)}
    {[0,1,2,3,4,5,6,7,8].map(i=><rect key={i} x={26+i*18} y={122} width="10" height="14" rx="1" fill="#c7d2fe"/>)}
    {/* Columns */}
    {[0,1,2,3,4].map(i=><rect key={i} x={55+i*22} y={80} width="6" height="80" rx="1" fill="#818cf8" opacity="0.5"/>)}
    {/* Dome */}
    <ellipse cx="110" cy="75" rx="50" ry="28" fill="#6366f1"/>
    <ellipse cx="110" cy="68" rx="36" ry="20" fill="#818cf8"/>
    <rect x="95" y="48" width="30" height="22" rx="1" fill="#6366f1"/>
    {/* Spire */}
    <line x1="110" y1="48" x2="110" y2="20" stroke="#4f46e5" strokeWidth="3"/>
    <circle cx="110" cy="18" r="4" fill="#f59e0b"/>
    {/* Left wing */}
    <rect x="0" y="100" width="55" height="60" rx="2" fill="#818cf8" opacity="0.6"/>
    {/* Right wing */}
    <rect x="165" y="100" width="55" height="60" rx="2" fill="#818cf8" opacity="0.6"/>
    {/* Ballot box overlay */}
    <rect x="148" y="95" width="50" height="40" rx="4" fill="#4f46e5"/>
    <rect x="148" y="92" width="50" height="9" rx="2" fill="#6366f1"/>
    <rect x="168" y="89" width="10" height="5" rx="1" fill="#3730a3"/>
    <line x1="156" y1="110" x2="190" y2="110" stroke="#a5b4fc" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="156" y1="117" x2="183" y2="117" stroke="#a5b4fc" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

/* ─── Step definitions ─────────────────────────────────────────── */
const STEPS = [
  { label: 'Election & Role',   sub: 'Select election and role to assign' },
  { label: 'Location Scope',    sub: 'Choose state/district/constituency' },
  { label: 'Org & Office',      sub: 'Select organization and office' },
  { label: 'Select Employees',  sub: 'Choose employees for assignment' },
  { label: 'Confirmation',      sub: 'Review and confirm assignment' },
];

/* ─── Reusable styled select ───────────────────────────────────── */
function StyledSelect({ label, icon: Icon, value, onChange, disabled, placeholder, options, helpText, required }) {
  return (
    <div>
      <label style={{ display:'block', fontSize:13, fontWeight:700, color:'#1e293b', marginBottom:8 }}>
        {label} {required && <span style={{ color:'#ef4444' }}>*</span>}
      </label>
      <div style={{ position:'relative' }}>
        {Icon && (
          <div style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
            <Icon size={15} color="#6366f1"/>
          </div>
        )}
        <select
          value={value}
          onChange={onChange}
          disabled={disabled}
          style={{
            width:'100%', padding:'11px 40px 11px', paddingLeft: Icon ? 40 : 14,
            fontSize:13, border:'1.5px solid #e2e8f0', borderRadius:10,
            backgroundColor: disabled ? '#f8fafc' : '#fff',
            color: value ? '#0f172a' : '#94a3b8',
            cursor: disabled ? 'not-allowed' : 'pointer',
            appearance:'none', WebkitAppearance:'none',
            outline:'none', transition:'border-color 0.15s',
            boxSizing:'border-box',
          }}
          onFocus={e => e.target.style.borderColor = '#6366f1'}
          onBlur={e => e.target.style.borderColor = '#e2e8f0'}
        >
          <option value="">{placeholder}</option>
          {options.map(o => <option key={o.id} value={o.id}>{o.name || o.label}</option>)}
        </select>
        {/* Custom chevron */}
        <ChevronRight size={14} color="#94a3b8" style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%) rotate(90deg)', pointerEvents:'none' }}/>
      </div>
      {helpText && <p style={{ fontSize:11, color:'#64748b', marginTop:6 }}>{helpText}</p>}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════ */
export const RoleAssignment = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  // Helper helpers for localStorage state retention
  const getStored = (key, fallback) => {
    const val = localStorage.getItem(`gems_ra_${key}`);
    if (val === null || val === 'undefined' || val === 'null' || val === '""' || val === '') return fallback;
    try {
      const parsed = JSON.parse(val);
      if (parsed === null || parsed === undefined || parsed === '') return fallback;
      return parsed;
    } catch {
      return val;
    }
  };
  const setStored = (key, val) => {
    localStorage.setItem(`gems_ra_${key}`, JSON.stringify(val));
  };

  const [step, setStep] = useState(() => getStored('step', 0));

  // Data
  const [elections, setElections]       = useState([]);
  const [roles, setRoles]               = useState([]);
  const [districts, setDistricts]       = useState([]);
  const [subdivisions, setSubdivisions] = useState([]);
  const [constituencies, setConstituencies] = useState([]);
  const [departments, setDepartments]   = useState([]);
  const [organisations, setOrganisations] = useState([]);
  const [offices, setOffices]           = useState([]);
  const [employees, setEmployees]       = useState([]);
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [totalPages, setTotalPages]     = useState(1);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [loadingOptions, setLoadingOptions]     = useState(false);
  const [loadingOffices, setLoadingOffices]     = useState(false);

  // Selections (Loaded from localStorage to survive page refresh)
  const [selectedElection, setSelectedElection]     = useState(() => getStored('selectedElection', ''));
  const [selectedRole, setSelectedRole]             = useState(() => getStored('selectedRole', ''));
  const [selectedDistrict, setSelectedDistrict]     = useState(() => getStored('selectedDistrict', ''));
  const [selectedSubdivision, setSelectedSubdivision] = useState(() => getStored('selectedSubdivision', ''));
  const [selectedConstituency, setSelectedConstituency] = useState(() => getStored('selectedConstituency', ''));
  const [selectedDepartment, setSelectedDepartment] = useState(() => getStored('selectedDepartment', ''));
  const [selectedOrganisation, setSelectedOrganisation] = useState(() => getStored('selectedOrganisation', ''));
  const [selectedOffice, setSelectedOffice]         = useState(() => getStored('selectedOffice', ''));
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState(() => getStored('selectedEmployeeIds', []));
  
  const [searchQuery, setSearchQuery]               = useState('');
  const [sortBy, setSortBy]                         = useState('name');
  const [sortOrder, setSortOrder]                   = useState('asc');
  const [page, setPage]                             = useState(1);
  const limit = 5;

  // Sync state changes to localStorage
  useEffect(() => { setStored('step', step); }, [step]);
  useEffect(() => { setStored('selectedElection', selectedElection); }, [selectedElection]);
  useEffect(() => { setStored('selectedRole', selectedRole); }, [selectedRole]);
  useEffect(() => { setStored('selectedDistrict', selectedDistrict); }, [selectedDistrict]);
  useEffect(() => { setStored('selectedSubdivision', selectedSubdivision); }, [selectedSubdivision]);
  useEffect(() => { setStored('selectedConstituency', selectedConstituency); }, [selectedConstituency]);
  useEffect(() => { setStored('selectedDepartment', selectedDepartment); }, [selectedDepartment]);
  useEffect(() => { setStored('selectedOrganisation', selectedOrganisation); }, [selectedOrganisation]);
  useEffect(() => { setStored('selectedOffice', selectedOffice); }, [selectedOffice]);
  useEffect(() => { setStored('selectedEmployeeIds', selectedEmployeeIds); }, [selectedEmployeeIds]);

  // Function to clear all stored state (called on success/reset)
  const clearWizardStorage = () => {
    ['step', 'selectedElection', 'selectedRole', 'selectedDistrict', 'selectedSubdivision', 'selectedConstituency', 'selectedDepartment', 'selectedOrganisation', 'selectedOffice', 'selectedEmployeeIds'].forEach(key => {
      localStorage.removeItem(`gems_ra_${key}`);
    });
  };

  // Load initial options
  useEffect(() => {
    setLoadingOptions(true);
    Promise.all([api.getElections(), api.getRoles(), api.getDistricts(), api.getDepartments()])
      .then(([e, r, d, dept]) => {
        setElections(e.data || []);
        setRoles(r.data || []);
        setDistricts(d.data || []);
        setDepartments(dept.data || []);
      })
      .catch(() => showToast('Failed to load setup options.', 'error'))
      .finally(() => setLoadingOptions(false));
  }, []);

  useEffect(() => {
    if (!selectedDistrict) { setSubdivisions([]); return; }
    api.getSubdivisions(selectedDistrict).then(r => { setSubdivisions(r.data||[]); }).catch(()=>{});
  }, [selectedDistrict]);

  useEffect(() => {
    if (!selectedSubdivision) { setConstituencies([]); return; }
    api.getConstituencies(selectedSubdivision).then(r => { setConstituencies(r.data||[]); }).catch(()=>{});
  }, [selectedSubdivision]);

  useEffect(() => {
    if (!selectedDepartment) { setOrganisations([]); return; }
    api.getOrganisations(selectedDepartment).then(r => { setOrganisations(r.data||[]); }).catch(()=>{});
  }, [selectedDepartment]);

  useEffect(() => {
    if (!selectedOrganisation) { setOffices([]); setSelectedOffice(''); return; }
    setLoadingOffices(true);
    api.getOffices(selectedOrganisation, selectedDistrict).then(r => {
      const list = r.data || [];
      setOffices(list);
      if (selectedOffice && !list.some(o => o.id === parseInt(selectedOffice, 10))) {
        setSelectedOffice('');
      }
    }).catch(() => {
      setOffices([]);
      setSelectedOffice('');
    }).finally(() => setLoadingOffices(false));
  }, [selectedOrganisation, selectedDistrict, selectedOffice]);

  // Automatically reset page to 1 whenever filters change to prevent out-of-bounds pagination
  useEffect(() => {
    setPage(1);
    setSelectedEmployeeIds([]);
  }, [selectedDistrict, selectedSubdivision, selectedConstituency, selectedDepartment, selectedOrganisation, selectedOffice]);

  useEffect(() => {
    if (step !== 3) return;
    const t = setTimeout(() => {
      setLoadingEmployees(true);
      const params = {
        districtId: selectedDistrict || undefined,
        officeId: selectedOffice || undefined,
        departmentId: selectedDepartment || undefined,
        organisationId: selectedOrganisation || undefined,
        excludeElectionId: selectedElection || undefined,
        search: searchQuery,
        sortBy,
        sortOrder,
        page,
        limit
      };
      console.log('Fetching employees with parameters:', params);
      api.getEmployees(params)
        .then(res => { setEmployees(res.employees||[]); setTotalEmployees(res.total||0); setTotalPages(res.totalPages||1); })
        .catch(()=>{})
        .finally(()=>setLoadingEmployees(false));
    }, 300);
    return () => clearTimeout(t);
  }, [step, selectedElection, selectedDistrict, selectedOffice, selectedDepartment, selectedOrganisation, searchQuery, sortBy, sortOrder, page]);

  const [existingAssignments, setExistingAssignments] = useState([]);

  // Load existing assignments when entering step 3
  useEffect(() => {
    if (step !== 3) return;
    api.getRoleAssignments()
      .then(res => {
        setExistingAssignments(res.data || []);
      })
      .catch(() => {});
  }, [step]);

  const getAssignmentForEmployee = (empId) => {
    return existingAssignments.find(
      a => a.employee_id === empId && a.election_id === parseInt(selectedElection, 10)
    );
  };

  const handleSort = col => { if (sortBy===col) setSortOrder(p=>p==='asc'?'desc':'asc'); else { setSortBy(col); setSortOrder('asc'); } setPage(1); };
  
  const toggleEmployee = id => {
    // If already assigned, prevent toggle
    if (getAssignmentForEmployee(id)) return;
    setSelectedEmployeeIds(p => p.includes(id) ? p.filter(x=>x!==id) : [...p,id]);
  };
  
  const toggleAll = () => {
    // Only toggle employees who do NOT have an existing assignment in this election
    const eligibleEmployees = employees.filter(e => !getAssignmentForEmployee(e.id));
    const eligibleIds = eligibleEmployees.map(e => e.id);
    const allEligibleSelected = eligibleIds.every(id => selectedEmployeeIds.includes(id));
    
    setSelectedEmployeeIds(p => 
      allEligibleSelected 
        ? p.filter(x => !eligibleIds.includes(x)) 
        : Array.from(new Set([...p, ...eligibleIds]))
    );
  };

  const handleSubmit = async () => {
    try {
      await api.createRoleAssignment({ electionId:selectedElection, roleId:selectedRole, employeeIds:selectedEmployeeIds, districtId:selectedDistrict, subdivisionId:selectedSubdivision, constituencyId:selectedConstituency });
      showToast('Role assignments submitted for approval!', 'success');
      clearWizardStorage();
      setStep(5);
    } catch(err) { showToast(err.response?.data?.message||'Failed to submit.', 'error'); }
  };

  const getOccupiedAssignment = () => {
    return existingAssignments.find(
      a => a.election_id === parseInt(selectedElection, 10) &&
           a.role_id === parseInt(selectedRole, 10) &&
           (selectedConstituency ? a.constituency_id === parseInt(selectedConstituency, 10) : 
            selectedSubdivision ? a.subdivision_id === parseInt(selectedSubdivision, 10) : 
            selectedDistrict ? a.district_id === parseInt(selectedDistrict, 10) : false) &&
           a.status !== 'REJECTED'
    );
  };

  const isValid = () => {
    if (step===0) return selectedElection && selectedRole;
    if (step===1) {
      const roleName = activeRole?.name || '';
      const isDeo = roleName.includes('DEO') || roleName.includes('District Election Officer');
      const isEroOrAero = roleName.includes('ERO') || roleName.includes('AERO') || roleName.includes('Electoral Registration Officer') || roleName.includes('Assistant Electoral Registration Officer');
      
      if (isDeo) return !!selectedDistrict;
      if (isEroOrAero) return selectedDistrict && selectedSubdivision;
      return selectedDistrict && selectedSubdivision && selectedConstituency;
    }
    if (step===2) return selectedDepartment && selectedOrganisation && !loadingOffices && (offices.length === 0 || selectedOffice);
    if (step===3) return selectedEmployeeIds.length > 0 && !getOccupiedAssignment();
    return true;
  };

  const activeElection    = elections.find(e=>e.id===parseInt(selectedElection,10));
  const activeRole        = roles.find(r=>r.id===parseInt(selectedRole,10));
  const activeDistrict    = districts.find(d=>d.id===parseInt(selectedDistrict,10));
  const activeSubdivision = subdivisions.find(s=>s.id===parseInt(selectedSubdivision,10));
  const activeConstituency= constituencies.find(c=>c.id===parseInt(selectedConstituency,10));
  const activeDepartment  = departments.find(d=>d.id===parseInt(selectedDepartment,10));
  const activeOrganisation= organisations.find(o=>o.id===parseInt(selectedOrganisation,10));
  const activeOffice      = offices.find(o=>o.id===parseInt(selectedOffice,10));

  if (loadingOptions) {
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:200, color:'#64748b', fontSize:14 }}>
        Loading…
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: 900,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      {/* ══ STEP PROGRESS BAR ══════════════════════════════════════════ */}
      {step < 5 && (
        <div
          style={{
            backgroundColor: "#fff",
            border: "1px solid #e8edf5",
            borderRadius: 14,
            padding: "16px 24px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
            overflowX: "auto",
          }}
        >
          <div
            style={{ display: "flex", alignItems: "flex-start", minWidth: 600 }}
          >
            {STEPS.map((s, i) => {
              const done = step > i;
              const active = step === i;
              return (
                <React.Fragment key={i}>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 6,
                      flex: 1,
                    }}
                  >
                    {/* Circle */}
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 13,
                        fontWeight: 800,
                        flexShrink: 0,
                        backgroundColor: done
                          ? "#22c55e"
                          : active
                            ? "#1e3a8a"
                            : "#f1f5f9",
                        color: done || active ? "#fff" : "#94a3b8",
                        border: active
                          ? "2px solid #3b82f6"
                          : done
                            ? "2px solid #22c55e"
                            : "2px solid #e2e8f0",
                        boxShadow: active
                          ? "0 0 0 4px rgba(59,130,246,0.15)"
                          : "none",
                      }}
                    >
                      {done ? <Check size={14} /> : i + 1}
                    </div>
                    {/* Label */}
                    <div style={{ textAlign: "center" }}>
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: active ? 700 : 500,
                          color: active
                            ? "#1e3a8a"
                            : done
                              ? "#374151"
                              : "#9ca3af",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {s.label}
                      </div>
                      <div
                        style={{
                          fontSize: 10,
                          color: "#9ca3af",
                          marginTop: 2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {s.sub}
                      </div>
                    </div>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        paddingTop: 14,
                        flex: "0 0 24px",
                      }}
                    >
                      <ChevronRight
                        size={16}
                        color={step > i ? "#22c55e" : "#e2e8f0"}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ WIZARD CARD ════════════════════════════════════════════════ */}
      <div
        style={{
          backgroundColor: "#fff",
          border: "1px solid #e8edf5",
          borderRadius: 14,
          boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
          overflow: "hidden",
        }}
      >
        {/* ── STEP 0: Election & Role ── */}
        {step === 0 && (
          <>
            {/* Hero section */}
            <div
              style={{
                position: "relative",
                padding: "32px 36px 28px",
                overflow: "hidden",
                background: "linear-gradient(135deg, #f8faff 60%, #eef2ff)",
              }}
            >
              <img
                src="/parliament.png"
                alt=""
                aria-hidden="true"
                style={{
                  position: "absolute",
                  right: "30px",
                  bottom: "-70px",
                  height: "230%",
                  width: "70%",
                  opacity: 0.45,
                  mixBlendMode: "multiply",
                  pointerEvents: "none",
                  userSelect: "none",
                }}
              />
              <div style={{ position: "relative", zIndex: 2 }}>
                <div style={{ marginBottom: 14 }}>
                  <BallotIcon />
                </div>
                <h2
                  style={{
                    margin: "0 0 8px",
                    fontSize: 26,
                    fontWeight: 900,
                    color: "#0f172a",
                    letterSpacing: "-0.02em",
                  }}
                >
                  Select Election &amp; Role
                </h2>
                <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>
                  Determine the target election cycle and the task role to
                  delegate.
                </p>
              </div>
            </div>

            {/* Fields */}
            <div style={{ padding: "28px 36px 20px" }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 20,
                  marginBottom: 16,
                }}
              >
                <StyledSelect
                  label="Election Cycle"
                  required
                  icon={Calendar}
                  value={selectedElection}
                  onChange={(e) => setSelectedElection(e.target.value)}
                  placeholder="-- Choose Election --"
                  options={elections.map((e) => ({
                    id: e.id,
                    name: `${e.name}${e.date ? " (" + new Date(e.date).getFullYear() + ")" : ""}`,
                  }))}
                  helpText="Select the election for which the role is to be assigned."
                />
                <StyledSelect
                  label="Designated Election Role"
                  required
                  icon={UserCog}
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  placeholder="-- Choose Role --"
                  options={roles}
                  helpText="Select the role that the employee will perform."
                />
              </div>
              {activeRole?.description && (
                <div
                  style={{
                    backgroundColor: "#f0f9ff",
                    border: "1px solid #bae6fd",
                    borderRadius: 10,
                    padding: "12px 16px",
                    fontSize: 12,
                    color: "#0369a1",
                  }}
                >
                  <b>Role Description:</b> {activeRole.description}
                </div>
              )}
            </div>

            {/* Info bar */}
            <div
              style={{
                margin: "0 36px 20px",
                backgroundColor: "#eff6ff",
                border: "1px solid #bfdbfe",
                borderRadius: 10,
                padding: "12px 16px",
                display: "flex",
                gap: 10,
                alignItems: "flex-start",
              }}
            >
              <Info
                size={15}
                color="#3b82f6"
                style={{ flexShrink: 0, marginTop: 1 }}
              />
              <div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#1d4ed8",
                    marginBottom: 3,
                  }}
                >
                  Information
                </div>
                <div
                  style={{ fontSize: 12, color: "#3b82f6", lineHeight: 1.5 }}
                >
                  Please select the election cycle and role carefully. These
                  selections will determine the subsequent steps in the
                  assignment process.
                </div>
              </div>
            </div>
          </>
        )}

        {/* ── STEP 1: Location Scope ── */}
        {step === 1 && (
          <div style={{ padding: "36px 36px 20px" }}>
            <div style={{ marginBottom: 6 }}>
              <MapPin size={28} color="#6366f1" />
            </div>
            <h2
              style={{
                margin: "0 0 8px",
                fontSize: 24,
                fontWeight: 900,
                color: "#0f172a",
              }}
            >
              Select Location Scope
            </h2>
            <p style={{ margin: "0 0 28px", fontSize: 13, color: "#64748b" }}>
              Define geographic bounds down to Constituency for election
              assignment.
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 16,
              }}
            >
              <StyledSelect
                label="District"
                required
                value={selectedDistrict}
                onChange={(e) => {
                  setSelectedDistrict(e.target.value);
                  setSelectedSubdivision('');
                  setSelectedConstituency('');
                  setSelectedOffice('');
                }}
                placeholder="-- Choose District --"
                options={districts}
                helpText="Select the target district."
              />
              <StyledSelect
                label="Subdivision"
                required
                value={selectedSubdivision}
                onChange={(e) => {
                  setSelectedSubdivision(e.target.value);
                  setSelectedConstituency('');
                }}
                disabled={!selectedDistrict}
                placeholder="-- Choose Subdivision --"
                options={subdivisions}
                helpText="Select subdivision within district."
              />
              <StyledSelect
                label="Constituency"
                required
                value={selectedConstituency}
                onChange={(e) => setSelectedConstituency(e.target.value)}
                disabled={!selectedSubdivision}
                placeholder="-- Choose Constituency --"
                options={constituencies}
                helpText="Select the constituency."
              />
            </div>
          </div>
        )}

        {/* ── STEP 2: Org & Office ── */}
        {step === 2 && (
          <div style={{ padding: "36px 36px 20px" }}>
            <div style={{ marginBottom: 6 }}>
              <Building size={28} color="#6366f1" />
            </div>
            <h2
              style={{
                margin: "0 0 8px",
                fontSize: 24,
                fontWeight: 900,
                color: "#0f172a",
              }}
            >
              Select Organisation &amp; Office
            </h2>
            <p style={{ margin: "0 0 28px", fontSize: 13, color: "#64748b" }}>
              Filter target employee groups by their official branch and
              workspace hierarchy.
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 16,
              }}
            >
              <StyledSelect
                label="Government Department"
                required
                value={selectedDepartment}
                onChange={(e) => {
                  setSelectedDepartment(e.target.value);
                  setSelectedOrganisation('');
                  setSelectedOffice('');
                }}
                placeholder="-- Choose Department --"
                options={departments}
                helpText="Select the government department."
              />
              <StyledSelect
                label="Organisation / Board"
                required
                value={selectedOrganisation}
                onChange={(e) => {
                  setSelectedOrganisation(e.target.value);
                  setSelectedOffice('');
                }}
                disabled={!selectedDepartment}
                placeholder="-- Choose Organisation --"
                options={organisations}
                helpText="Select organisation under department."
              />
              <StyledSelect
                label="Designated Local Office"
                required
                value={selectedOffice}
                onChange={(e) => setSelectedOffice(e.target.value)}
                disabled={!selectedOrganisation}
                placeholder={loadingOffices ? 'Loading offices...' : offices.length === 0 ? '-- No office found; organisation scope will be used --' : '-- Choose Office --'}
                options={offices}
                helpText={offices.length === 0 && selectedOrganisation && !loadingOffices ? 'No mapped office exists for this organisation and district. You can continue with the organisation scope.' : 'Select the local office.'}
              />
            </div>
          </div>
        )}

        {/* ── STEP 3: Select Employees ── */}
        {step === 3 && (
          <div style={{ padding: "28px 36px 20px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 20,
              }}
            >
              <div>
                <h2
                  style={{
                    margin: "0 0 4px",
                    fontSize: 22,
                    fontWeight: 900,
                    color: "#0f172a",
                  }}
                >
                  Select Employees
                </h2>
                <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>
                  Select one or more employees for role delegation. (
                  {selectedEmployeeIds.length} Selected)
                </p>
              </div>
              <div style={{ position: "relative" }}>
                <Search
                  size={14}
                  style={{
                    position: "absolute",
                    left: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#94a3b8",
                  }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search name, code..."
                  style={{
                    padding: "9px 12px 9px 34px",
                    borderRadius: 9,
                    border: "1.5px solid #e2e8f0",
                    fontSize: 13,
                    width: 220,
                    outline: "none",
                    backgroundColor: "#f8fafc",
                  }}
                />
              </div>
            </div>

            {getOccupiedAssignment() && (
              <div style={{
                marginBottom: 16, backgroundColor: '#fffbeb', border: '1px solid #fde68a',
                borderRadius: 10, padding: '12px 16px', display: 'flex', gap: 10, alignItems: 'flex-start'
              }}>
                <span style={{ fontSize: 16, marginTop: 1 }}>⚠️</span>
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#b45309', marginBottom: 2 }}>Role Already Occupied</div>
                  <div style={{ fontSize: 12, color: '#b45309', lineHeight: 1.5 }}>
                    The role <b>{activeRole?.name}</b> is already assigned to <b>{getOccupiedAssignment().employee_name || `Employee #${getOccupiedAssignment().employee_id}`}</b> in <b>{activeElection?.name}</b> at this location scope. You cannot assign another officer to this role at this location.
                  </div>
                </div>
              </div>
            )}

            {loadingEmployees ? (
              <div
                style={{ textAlign: "center", padding: 32, color: "#94a3b8" }}
              >
                Loading employees…
              </div>
            ) : employees.length === 0 ? (
              <div
                style={{ textAlign: "center", padding: "48px 32px", color: "#64748b", backgroundColor: '#f8fafc', borderRadius: 12, border: '1.5px dashed #e2e8f0' }}
              >
                <Users size={40} style={{ marginBottom: 12, opacity: 0.4, color: '#6366f1' }} />
                <h3 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700, color: '#0f172a' }}>No Employees Found</h3>
                <p style={{ margin: '0 0 16px', fontSize: 13, color: '#64748b', maxWidth: 360, ...{ marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.5 } }}>
                  We couldn't find any employees matching the selected Department, Organisation, or Office scope.
                </p>
                {(selectedDepartment || selectedOrganisation || selectedOffice) && (
                  <button
                    onClick={() => {
                      setSelectedDepartment('');
                      setSelectedOrganisation('');
                      setSelectedOffice('');
                    }}
                    style={{
                      padding: '8px 16px', borderRadius: 8, border: '1px solid #e2e8f0',
                      backgroundColor: '#fff', color: '#4f46e5', fontSize: 12, fontWeight: 600,
                      cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                    }}
                  >
                    Clear Organisation/Office Filters
                  </button>
                )}
              </div>
            ) : (
              <div>
                <div
                  style={{
                    border: "1px solid #e8edf5",
                    borderRadius: 10,
                    overflow: "hidden",
                    marginBottom: 12,
                  }}
                >
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      fontSize: 13,
                    }}
                  >
                    <thead
                      style={{
                        backgroundColor: "#f8fafc",
                        borderBottom: "1px solid #e8edf5",
                      }}
                    >
                      <tr>
                        <th style={{ padding: "10px 14px", width: 40 }}>
                          <input
                            type="checkbox"
                            checked={
                              employees.length > 0 &&
                              employees.every((e) =>
                                selectedEmployeeIds.includes(e.id),
                              )
                            }
                            onChange={toggleAll}
                            style={{ width: 14, height: 14, cursor: "pointer" }}
                          />
                        </th>
                        {[
                          ["name", "Employee Name"],
                          ["code", "Employee Code"],
                        ].map(([col, lbl]) => (
                          <th
                            key={col}
                            onClick={() => handleSort(col)}
                            style={{
                              padding: "10px 14px",
                              textAlign: "left",
                              fontWeight: 700,
                              color: "#475569",
                              fontSize: 11,
                              textTransform: "uppercase",
                              letterSpacing: "0.06em",
                              cursor: "pointer",
                              userSelect: "none",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {lbl}{" "}
                            <ArrowUpDown
                              size={10}
                              style={{ verticalAlign: "middle", marginLeft: 2 }}
                            />
                          </th>
                        ))}
                        <th
                          style={{
                            padding: "10px 14px",
                            textAlign: "left",
                            fontWeight: 700,
                            color: "#475569",
                            fontSize: 11,
                            textTransform: "uppercase",
                            letterSpacing: "0.06em",
                          }}
                        >
                          Designation
                        </th>
                        <th
                          style={{
                            padding: "10px 14px",
                            textAlign: "left",
                            fontWeight: 700,
                            color: "#475569",
                            fontSize: 11,
                            textTransform: "uppercase",
                            letterSpacing: "0.06em",
                          }}
                        >
                          Phone
                        </th>
                        <th
                          style={{
                            padding: "10px 14px",
                            textAlign: "left",
                            fontWeight: 700,
                            color: "#475569",
                            fontSize: 11,
                            textTransform: "uppercase",
                            letterSpacing: "0.06em",
                          }}
                        >
                          District
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map((emp, i) => {
                        const sel = selectedEmployeeIds.includes(emp.id);
                        const exist = getAssignmentForEmployee(emp.id);
                        
                        return (
                          <tr
                            key={emp.id}
                            style={{
                              borderBottom: i < employees.length - 1 ? "1px solid #f1f5f9" : "none",
                              backgroundColor: exist ? '#f8fafc' : sel ? "#eff6ff" : "#fff",
                              opacity: exist ? 0.6 : 1,
                              cursor: exist ? 'not-allowed' : 'pointer',
                            }}
                            onClick={() => { if(!exist) toggleEmployee(emp.id); }}
                            onMouseEnter={(e) => {
                              if (!sel && !exist) e.currentTarget.style.backgroundColor = "#f8fafc";
                            }}
                            onMouseLeave={(e) => {
                              if (!sel && !exist) e.currentTarget.style.backgroundColor = exist ? '#f8fafc' : "#fff";
                            }}
                          >
                            <td style={{ padding: "10px 14px" }}>
                              <input
                                type="checkbox"
                                checked={sel}
                                disabled={!!exist}
                                onChange={() => { if(!exist) toggleEmployee(emp.id); }}
                                onClick={(e) => e.stopPropagation()}
                                style={{
                                  width: 14,
                                  height: 14,
                                  cursor: exist ? 'not-allowed' : "pointer",
                                }}
                              />
                            </td>
                            <td style={{ padding: "10px 14px", fontWeight: 600, color: "#0f172a" }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span>{emp.name}</span>
                                {exist && (
                                  <span style={{
                                    fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 4,
                                    backgroundColor: exist.status === 'APPROVED' ? '#dcfce7' : '#fef3c7',
                                    color: exist.status === 'APPROVED' ? '#15803d' : '#b45309',
                                    border: `1px solid ${exist.status === 'APPROVED' ? '#bbf7d0' : '#fde68a'}`,
                                  }}>
                                    Assigned: {exist.role_name || `Role #${exist.role_id}`}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td style={{ padding: "10px 14px", fontFamily: "monospace", color: "#64748b" }}>
                              {emp.code}
                            </td>
                            <td style={{ padding: "10px 14px", color: "#475569" }}>
                              {emp.designation}
                            </td>
                            <td style={{ padding: "10px 14px", color: "#475569" }}>
                              {emp.phone_number}
                            </td>
                            <td
                              style={{ padding: "10px 14px", color: "#475569" }}
                            >
                              {emp.district_name}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {/* Pagination */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span style={{ fontSize: 12, color: "#64748b" }}>
                    Page <b>{page}</b> of <b>{totalPages}</b> · {totalEmployees}{" "}
                    employees
                  </span>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button
                      onClick={() => setPage((p) => Math.max(p - 1, 1))}
                      disabled={page === 1}
                      style={{
                        padding: "5px 10px",
                        borderRadius: 7,
                        border: "1px solid #e2e8f0",
                        backgroundColor: "#fff",
                        cursor: "pointer",
                        fontSize: 12,
                        opacity: page === 1 ? 0.4 : 1,
                      }}
                    >
                      <ChevronLeft size={12} />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => (
                      <button
                        key={i}
                        onClick={() => setPage(i + 1)}
                        style={{
                          padding: "5px 10px",
                          borderRadius: 7,
                          border: "1px solid",
                          fontSize: 12,
                          cursor: "pointer",
                          backgroundColor: page === i + 1 ? "#1e3a8a" : "#fff",
                          color: page === i + 1 ? "#fff" : "#475569",
                          borderColor: page === i + 1 ? "#1e3a8a" : "#e2e8f0",
                        }}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      onClick={() =>
                        setPage((p) => Math.min(p + 1, totalPages))
                      }
                      disabled={page === totalPages}
                      style={{
                        padding: "5px 10px",
                        borderRadius: 7,
                        border: "1px solid #e2e8f0",
                        backgroundColor: "#fff",
                        cursor: "pointer",
                        fontSize: 12,
                        opacity: page === totalPages ? 0.4 : 1,
                      }}
                    >
                      <ChevronRight size={12} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── STEP 4: Confirmation ── */}
        {step === 4 && (
          <div style={{ padding: "36px" }}>
            <div style={{ marginBottom: 6 }}>
              <FileCheck size={28} color="#6366f1" />
            </div>
            <h2
              style={{
                margin: "0 0 8px",
                fontSize: 22,
                fontWeight: 900,
                color: "#0f172a",
              }}
            >
              Confirm Assignment
            </h2>
            <p style={{ margin: "0 0 24px", fontSize: 13, color: "#64748b" }}>
              Review the details below before submitting for approval.
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  backgroundColor: "#f8fafc",
                  borderRadius: 12,
                  border: "1px solid #e8edf5",
                  padding: "16px 20px",
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#64748b",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    marginBottom: 12,
                  }}
                >
                  Deployment Details
                </div>
                {[
                  ["Election", activeElection?.name],
                  ["Role", activeRole?.name],
                  ["District", activeDistrict?.name],
                  ["Subdivision", activeSubdivision?.name],
                  ["Constituency", activeConstituency?.name],
                  ["Department", activeDepartment?.name],
                  ["Organisation", activeOrganisation?.name],
                  ["Office", activeOffice?.name],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "6px 0",
                      borderBottom: "1px solid #f1f5f9",
                      fontSize: 12,
                    }}
                  >
                    <span style={{ color: "#64748b", fontWeight: 500 }}>
                      {k}
                    </span>
                    <span style={{ fontWeight: 700, color: "#0f172a" }}>
                      {v || "—"}
                    </span>
                  </div>
                ))}
              </div>
              <div
                style={{
                  backgroundColor: "#f8fafc",
                  borderRadius: 12,
                  border: "1px solid #e8edf5",
                  padding: "16px 20px",
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#64748b",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    marginBottom: 12,
                  }}
                >
                  Selected Officers ({selectedEmployeeIds.length})
                </div>
                <div
                  style={{
                    maxHeight: 200,
                    overflowY: "auto",
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  {selectedEmployeeIds.map((id) => {
                    const emp = employees.find((e) => e.id === id) || {
                      name: `Employee #${id}`,
                      code: "—",
                    };
                    return (
                      <div
                        key={id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          padding: "6px 0",
                          borderBottom: "1px solid #f1f5f9",
                          fontSize: 12,
                        }}
                      >
                        <span style={{ fontWeight: 600, color: "#0f172a" }}>
                          {emp.name}
                        </span>
                        <span
                          style={{ fontFamily: "monospace", color: "#94a3b8" }}
                        >
                          {emp.code}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <div
              style={{
                backgroundColor: "#fffbeb",
                border: "1px solid #fde68a",
                borderRadius: 10,
                padding: "12px 16px",
                display: "flex",
                gap: 10,
                fontSize: 12,
                color: "#92400e",
              }}
            >
              <span>⚠️</span>
              <span>
                Confirming will place these assignments in{" "}
                <b>Pending Approval</b> state. They will not be finalized until
                an administrator approves them.
              </span>
            </div>
          </div>
        )}

        {/* ── STEP 5: Success ── */}
        {step === 5 && (
          <div style={{ padding: 60, textAlign: "center" }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                backgroundColor: "#f0fdf4",
                border: "2px solid #86efac",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 20px",
              }}
            >
              <CheckCircle2 size={36} color="#22c55e" />
            </div>
            <h2
              style={{
                margin: "0 0 8px",
                fontSize: 20,
                fontWeight: 800,
                color: "#0f172a",
              }}
            >
              Role Assignments Submitted Successfully
            </h2>
            <p
              style={{
                margin: "0 0 28px",
                fontSize: 13,
                color: "#64748b",
                maxWidth: 400,
                marginLeft: "auto",
                marginRight: "auto",
                lineHeight: 1.6,
              }}
            >
              The role assignments have been registered and sent to the
              supervisor queue for verification.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button
                onClick={() => {
                  setSelectedEmployeeIds([]);
                  setStep(0);
                }}
                style={{
                  padding: "10px 20px",
                  borderRadius: 9,
                  border: "1.5px solid #e2e8f0",
                  backgroundColor: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#475569",
                  cursor: "pointer",
                }}
              >
                Assign More Roles
              </button>
              <button
                onClick={() => navigate("/pending")}
                style={{
                  padding: "10px 20px",
                  borderRadius: 9,
                  border: "none",
                  backgroundColor: "#1e3a8a",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                View Pending Queue
              </button>
            </div>
          </div>
        )}

        {/* ── FOOTER NAV ── */}
        {step < 5 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "16px 36px",
              backgroundColor: "#f8fafc",
              borderTop: "1px solid #e8edf5",
            }}
          >
            <button
              onClick={() => setStep((s) => Math.max(s - 1, 0))}
              disabled={step === 0}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "9px 18px",
                borderRadius: 9,
                border: "1.5px solid #e2e8f0",
                backgroundColor: "#fff",
                fontSize: 13,
                fontWeight: 600,
                color: "#475569",
                cursor: step === 0 ? "not-allowed" : "pointer",
                opacity: step === 0 ? 0.4 : 1,
              }}
            >
              <ChevronLeft size={15} /> Previous
            </button>

            {step === 4 ? (
              <button
                onClick={handleSubmit}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "10px 24px",
                  borderRadius: 9,
                  border: "none",
                  backgroundColor: "#15803d",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                Submit Assignments <Check size={15} />
              </button>
            ) : (
              <button
                onClick={() => setStep((s) => Math.min(s + 1, 4))}
                disabled={!isValid()}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "10px 24px",
                  borderRadius: 9,
                  border: "none",
                  backgroundColor: isValid() ? "#1e3a8a" : "#94a3b8",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#fff",
                  cursor: isValid() ? "pointer" : "not-allowed",
                }}
              >
                Next <ChevronRight size={15} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RoleAssignment;
