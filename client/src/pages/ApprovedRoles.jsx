import React, { useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert, Award, MapPin, Trash2, Search } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ConfirmationModal from '../components/ConfirmationModal';

export const ApprovedRoles = () => {
  const { showToast } = useToast();
  const [assignments, setAssignments] = useState([]);
  const [filteredAssignments, setFilteredAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    id: null,
    employeeName: '',
    roleName: ''
  });

  const fetchApprovedAssignments = async () => {
    try {
      setLoading(true);
      const res = await api.getRoleAssignments('APPROVED');
      setAssignments(res.data || []);
      setFilteredAssignments(res.data || []);
    } catch (err) {
      showToast('Failed to load approved deployments.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovedAssignments();
  }, []);

  // Filter local results based on search input
  useEffect(() => {
    if (!searchQuery) {
      setFilteredAssignments(assignments);
      return;
    }
    const query = searchQuery.toLowerCase();
    const filtered = assignments.filter(ra => 
      (ra.employee_name && ra.employee_name.toLowerCase().includes(query)) ||
      (ra.employee_code && ra.employee_code.toLowerCase().includes(query)) ||
      (ra.role_name && ra.role_name.toLowerCase().includes(query)) ||
      (ra.election_name && ra.election_name.toLowerCase().includes(query))
    );
    setFilteredAssignments(filtered);
  }, [searchQuery, assignments]);

  const openConfirmation = (id, employeeName, roleName) => {
    setModalConfig({
      isOpen: true,
      id,
      employeeName,
      roleName
    });
  };

  const closeConfirmation = () => {
    setModalConfig({
      isOpen: false,
      id: null,
      employeeName: '',
      roleName: ''
    });
  };

  const handleRevoke = async () => {
    const { id } = modalConfig;
    try {
      await api.deleteRoleAssignment(id);
      showToast('Role deployment revoked successfully!', 'success');
      fetchApprovedAssignments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to revoke assignment.', 'error');
    } finally {
      closeConfirmation();
    }
  };

  if (loading) {
    return <LoadingSkeleton type="table" rows={6} cols={5} />;
  }

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            Approved Deployments
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Authorised officers deployed for current election cycles.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Quick Search */}
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search officer, role, code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:border-govblue-500 transition"
            />
          </div>

          <span className="px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-full whitespace-nowrap">
            {filteredAssignments.length} Active Deployments
          </span>
        </div>
      </div>

      {filteredAssignments.length === 0 ? (
        <EmptyState 
          title="No approved deployments" 
          description={searchQuery ? "No records match your search term." : "Deployments queue is empty. Visit 'Role Assignment' to begin deploying officers."}
          icon={CheckCircle2}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs text-left">
              <thead className="bg-slate-50 font-bold text-slate-700 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Officer Details</th>
                  <th className="px-6 py-3.5">Target Election</th>
                  <th className="px-6 py-3.5">Assigned Role</th>
                  <th className="px-6 py-3.5">Scope / Location</th>
                  <th className="px-6 py-3.5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100 text-slate-600">
                {filteredAssignments.map(ra => (
                  <tr key={ra.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800">{ra.employee_name}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{ra.employee_code} • {ra.employee_designation}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">{ra.election_name}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-govblue-700 font-semibold">
                        <Award className="w-3.5 h-3.5 text-emerald-500" />
                        {ra.role_name}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <div className="font-semibold text-slate-700">{ra.constituency_name}</div>
                          <div className="text-[10px] text-slate-400">{ra.district_name} • {ra.subdivision_name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => openConfirmation(ra.id, ra.employee_name, ra.role_name)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-500 hover:text-white border border-rose-200 rounded-lg text-[10px] font-bold transition focus:outline-none"
                        title="Revoke Assignment"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Revoke
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={modalConfig.isOpen}
        title="Revoke Election Deployment"
        message={`Are you sure you want to revoke the role assignment of ${modalConfig.employeeName} as ${modalConfig.roleName}? This action deletes their deployment and registers a security log.`}
        onConfirm={handleRevoke}
        onCancel={closeConfirmation}
        confirmText="Confirm Revocation"
        type="danger"
      />

    </div>
  );
};

export default ApprovedRoles;
