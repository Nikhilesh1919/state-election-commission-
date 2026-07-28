import React, { useEffect, useState } from 'react';
import { Clock, Check, X, ShieldAlert, Award, MapPin } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ConfirmationModal from '../components/ConfirmationModal';

export const PendingApproval = () => {
  const { showToast } = useToast();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    id: null,
    action: '', // 'APPROVED' or 'REJECTED'
    employeeName: ''
  });

  const fetchPendingAssignments = async () => {
    try {
      setLoading(true);
      const res = await api.getRoleAssignments('PENDING');
      setAssignments(res.data || []);
    } catch (err) {
      showToast('Failed to load pending assignments.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingAssignments();
  }, []);

  const openConfirmation = (id, action, employeeName) => {
    setModalConfig({
      isOpen: true,
      id,
      action,
      employeeName
    });
  };

  const closeConfirmation = () => {
    setModalConfig({
      isOpen: false,
      id: null,
      action: '',
      employeeName: ''
    });
  };

  const handleStatusChange = async () => {
    const { id, action } = modalConfig;
    try {
      await api.updateRoleAssignment(id, action);
      showToast(`Role assignment ${action.toLowerCase()} successfully!`, 'success');
      // Refresh list
      fetchPendingAssignments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update assignment.', 'error');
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
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-500" />
            Pending Approvals Queue
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Verify and authorize role assignments submitted by field offices.</p>
        </div>
        <span className="px-3 py-1 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold rounded-full">
          {assignments.length} Pending Actions
        </span>
      </div>

      {assignments.length === 0 ? (
        <EmptyState 
          title="No pending approvals" 
          description="Everything is processed! All submitted role assignments have been verified."
          icon={Clock}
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
                {assignments.map(ra => (
                  <tr key={ra.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800">{ra.employee_name}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{ra.employee_code} • {ra.employee_designation}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">{ra.election_name}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-govblue-700 font-semibold">
                        <Award className="w-3.5 h-3.5 text-amber-500" />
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
                      <div className="flex justify-center items-center gap-1.5">
                        <button
                          onClick={() => openConfirmation(ra.id, 'APPROVED', ra.employee_name)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white border border-emerald-200 rounded-lg text-[10px] font-bold transition focus:outline-none"
                          title="Approve Assignment"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => openConfirmation(ra.id, 'REJECTED', ra.employee_name)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-500 hover:text-white border border-rose-200 rounded-lg text-[10px] font-bold transition focus:outline-none"
                          title="Reject Assignment"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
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
        title={`${modalConfig.action === 'APPROVED' ? 'Approve' : 'Reject'} Role Assignment`}
        message={`Are you sure you want to ${modalConfig.action === 'APPROVED' ? 'approve' : 'reject'} the election assignment for officer ${modalConfig.employeeName}?`}
        onConfirm={handleStatusChange}
        onCancel={closeConfirmation}
        confirmText={modalConfig.action === 'APPROVED' ? 'Confirm Approval' : 'Confirm Rejection'}
        type={modalConfig.action === 'APPROVED' ? 'success' : 'danger'}
      />

    </div>
  );
};

export default PendingApproval;
