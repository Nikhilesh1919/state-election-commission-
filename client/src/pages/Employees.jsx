import React, { useEffect, useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Edit2, 
  Trash2, 
  Search, 
  MapPin, 
  Building, 
  Phone, 
  Hash, 
  RefreshCw,
  Plus,
  Briefcase,
  X
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ConfirmationModal from '../components/ConfirmationModal';

export const Employees = () => {
  const { showToast } = useToast();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering & Pagination State
  const [search, setSearch] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedOffice, setSelectedOffice] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEmployees, setTotalEmployees] = useState(0);

  // Dropdowns Lists for Filtering & Forms
  const [districts, setDistricts] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [filterOffices, setFilterOffices] = useState([]);
  const [formOrganisations, setFormOrganisations] = useState([]);
  const [formOffices, setFormOffices] = useState([]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    code: '',
    designation: '',
    phone_number: '',
    district_id: '',
    department_id: '',
    organisation_id: '',
    office_id: ''
  });

  // Delete State
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);

  // Load Setup Data (Districts, Departments)
  useEffect(() => {
    async function loadSetupData() {
      try {
        const [distRes, deptRes] = await Promise.all([
          api.getDistricts(),
          api.getDepartments()
        ]);
        setDistricts(distRes.data || []);
        setDepartments(deptRes.data || []);
      } catch (err) {
        showToast('Failed to load filter setup data.', 'error');
      }
    }
    loadSetupData();
  }, [showToast]);

  // Load all offices for filter dropdown
  useEffect(() => {
    api.getOffices()
      .then(res => setFilterOffices(res.data || []))
      .catch(() => showToast('Failed to load offices filter list.', 'error'));
  }, [showToast]);

  // Fetch Employees function
  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await api.getEmployees({
        page,
        limit: 8,
        search,
        districtId: selectedDistrict,
        departmentId: selectedDepartment,
        officeId: selectedOffice,
        sortBy,
        sortOrder
      });
      setEmployees(res.employees || []);
      setTotalEmployees(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      showToast('Failed to load employees list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when page, search, or filters change
  useEffect(() => {
    fetchEmployees();
  }, [page, selectedDistrict, selectedDepartment, selectedOffice, sortBy, sortOrder]);

  // Trigger search on debounce or manual button
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchEmployees();
  };

  // Reset Filters
  const handleClearFilters = () => {
    setSearch('');
    setSelectedDistrict('');
    setSelectedDepartment('');
    setSelectedOffice('');
    setPage(1);
  };

  // Open Form Modal for Create
  const handleAddClick = () => {
    setFormOrganisations([]);
    setFormOffices([]);
    setFormData({
      id: null,
      name: '',
      code: '',
      designation: '',
      phone_number: '',
      district_id: '',
      department_id: '',
      organisation_id: '',
      office_id: ''
    });
    setIsModalOpen(true);
  };

  // Open Form Modal for Edit (pre-loading dependants)
  const handleEditClick = async (emp) => {
    try {
      let orgs = [];
      let offices = [];
      if (emp.department_id) {
        const orgRes = await api.getOrganisations(emp.department_id);
        orgs = orgRes.data || [];
      }
      if (emp.organisation_id) {
        const officeRes = await api.getOffices(emp.organisation_id);
        offices = officeRes.data || [];
      }
      setFormOrganisations(orgs);
      setFormOffices(offices);
      setFormData({
        id: emp.id,
        name: emp.name || '',
        code: emp.code || '',
        designation: emp.designation || '',
        phone_number: emp.phone_number || '',
        district_id: emp.district_id || '',
        department_id: emp.department_id || '',
        organisation_id: emp.organisation_id || '',
        office_id: emp.office_id || ''
      });
      setIsModalOpen(true);
    } catch (err) {
      showToast('Failed to load employee relational dropdowns.', 'error');
    }
  };

  // Fetch organisations for form when department changes
  const handleFormDeptChange = async (deptId) => {
    setFormData(prev => ({ ...prev, department_id: deptId, organisation_id: '', office_id: '' }));
    if (!deptId) {
      setFormOrganisations([]);
      setFormOffices([]);
      return;
    }
    try {
      const res = await api.getOrganisations(deptId);
      setFormOrganisations(res.data || []);
      setFormOffices([]);
    } catch (err) {
      showToast('Failed to load organisations for chosen department.', 'error');
    }
  };

  // Fetch offices for form when organisation changes
  const handleFormOrgChange = async (orgId) => {
    setFormData(prev => ({ ...prev, organisation_id: orgId, office_id: '' }));
    if (!orgId) {
      setFormOffices([]);
      return;
    }
    try {
      const res = await api.getOffices(orgId);
      setFormOffices(res.data || []);
    } catch (err) {
      showToast('Failed to load offices for chosen organisation.', 'error');
    }
  };

  // Handle Form Submit
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    // Validations
    if (!formData.name.trim() || !formData.code.trim() || !formData.designation.trim()) {
      showToast('Please fill in all required fields.', 'warning');
      return;
    }

    try {
      setSubmitting(true);
      if (formData.id) {
        // Edit Mode
        await api.updateEmployee(formData.id, formData);
        showToast('Employee details updated successfully!', 'success');
      } else {
        // Create Mode
        await api.createEmployee(formData);
        showToast('Employee created successfully!', 'success');
      }
      setIsModalOpen(false);
      fetchEmployees();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error occurred during employee saving.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete Confirmation
  const handleDeleteClick = (emp) => {
    setEmployeeToDelete(emp);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!employeeToDelete) return;
    try {
      await api.deleteEmployee(employeeToDelete.id);
      showToast(`Employee ${employeeToDelete.name} deleted successfully.`, 'success');
      fetchEmployees();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete employee.', 'error');
    } finally {
      setDeleteConfirmOpen(false);
      setEmployeeToDelete(null);
    }
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-govblue-600" />
            Employee Directory
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Manage details, departments, and regional districts of participating government personnel.</p>
        </div>
        
        <button
          onClick={handleAddClick}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-govblue-600 hover:bg-govblue-700 text-black rounded-lg text-xs font-semibold shadow-sm transition"
        >
          <UserPlus className="w-4 h-4" />
          Add Employee
        </button>
      </div>

      {/* Filters Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          
          {/* Quick Search */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, code, designation..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:border-govblue-500 transition"
            />
          </div>

          {/* District Dropdown */}
          <select
            value={selectedDistrict}
            onChange={(e) => { setSelectedDistrict(e.target.value); setPage(1); }}
            className="text-xs border border-slate-200 rounded-lg bg-slate-50 px-3 py-2.5 focus:outline-none focus:border-govblue-500 transition"
          >
            <option value="">All Districts</option>
            {districts.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          {/* Department Dropdown */}
          <select
            value={selectedDepartment}
            onChange={(e) => { setSelectedDepartment(e.target.value); setPage(1); }}
            className="text-xs border border-slate-200 rounded-lg bg-slate-50 px-3 py-2.5 focus:outline-none focus:border-govblue-500 transition"
          >
            <option value="">All Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          {/* Office Dropdown */}
          <select
            value={selectedOffice}
            onChange={(e) => { setSelectedOffice(e.target.value); setPage(1); }}
            className="text-xs border border-slate-200 rounded-lg bg-slate-50 px-3 py-2.5 focus:outline-none focus:border-govblue-500 transition"
          >
            <option value="">All Offices</option>
            {filterOffices.map(o => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>
        </form>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-500">
            Found <b>{totalEmployees}</b> employees
          </span>

          <button
            onClick={handleClearFilters}
            className="text-slate-600 hover:text-slate-900 font-semibold"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Main Table / Directory List */}
      {loading ? (
        <LoadingSkeleton type="table" rows={8} cols={5} />
      ) : employees.length === 0 ? (
        <EmptyState 
          title="No Employees Found"
          description="We couldn't find any employees matching the search filters. Try clearing filters or add a new employee."
          action={handleAddClick}
          actionText="Add New Employee"
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-semibold">
                  <th 
                    onClick={() => toggleSort('name')}
                    className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition whitespace-nowrap"
                  >
                    Employee <span className="text-[10px] text-slate-400">{sortBy === 'name' ? (sortOrder === 'asc' ? '▲' : '▼') : '⇅'}</span>
                  </th>
                  <th 
                    onClick={() => toggleSort('code')}
                    className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition whitespace-nowrap"
                  >
                    Code <span className="text-[10px] text-slate-400">{sortBy === 'code' ? (sortOrder === 'asc' ? '▲' : '▼') : '⇅'}</span>
                  </th>
                  <th 
                    onClick={() => toggleSort('designation')}
                    className="px-6 py-4 cursor-pointer hover:bg-slate-100 transition whitespace-nowrap"
                  >
                    Designation <span className="text-[10px] text-slate-400">{sortBy === 'designation' ? (sortOrder === 'asc' ? '▲' : '▼') : '⇅'}</span>
                  </th>
                  <th className="px-6 py-4 whitespace-nowrap">Location / Dep. Setup</th>
                  <th className="px-6 py-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
                {employees.map(emp => (
                  <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                    
                    {/* Employee Profile */}
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{emp.name}</div>
                      {emp.phone_number && (
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {emp.phone_number}
                        </div>
                      )}
                    </td>

                    {/* Employee Code */}
                    <td className="px-6 py-4">
                      <span className="font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] border border-slate-200">
                        {emp.code}
                      </span>
                    </td>

                    {/* Designation */}
                    <td className="px-6 py-4">
                      <div className="font-medium">{emp.designation}</div>
                    </td>

                    {/* Department, Office, District */}
                    <td className="px-6 py-4 space-y-1">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{emp.district_name || 'No District'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                        <Building className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {emp.department_name || 'No Dept'}
                          {emp.office_name ? ` • ${emp.office_name}` : ''}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleEditClick(emp)}
                          title="Edit Details"
                          className="p-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-600 hover:text-govblue-700 transition"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(emp)}
                          title="Delete Employee"
                          className="p-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-600 hover:text-rose-600 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-t border-slate-200 text-xs">
              <span className="text-slate-500">
                Page <b>{page}</b> of <b>{totalPages}</b>
              </span>
              
              <div className="flex gap-1.5">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  className="px-3 py-1.5 border border-slate-200 rounded bg-white hover:bg-slate-50 text-slate-600 font-semibold disabled:opacity-50 transition"
                >
                  Prev
                </button>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`px-3 py-1.5 border rounded font-semibold transition ${
                      page === i + 1
                        ? 'bg-govblue-600 text-white border-govblue-600'
                        : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 border border-slate-200 rounded bg-white hover:bg-slate-50 text-slate-600 font-semibold disabled:opacity-50 transition"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-govblue-600" />
                {formData.id ? 'Edit Employee Details' : 'Register New Employee'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-slate-200 rounded-full text-slate-500 hover:text-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              
              {/* Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Full Name <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amit Kumar"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus:outline-none focus:border-govblue-500 transition"
                />
              </div>

              {/* Code & Designation */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Employee Code <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    disabled={!!formData.id} // Disable in edit mode to preserve integrity
                    placeholder="e.g. EMP100"
                    value={formData.code}
                    onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))}
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus:outline-none focus:border-govblue-500 disabled:opacity-75 transition font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Designation <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Primary Teacher"
                    value={formData.designation}
                    onChange={(e) => setFormData(prev => ({ ...prev, designation: e.target.value }))}
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus:outline-none focus:border-govblue-500 transition"
                  />
                </div>
              </div>

              {/* Phone & District */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="e.g. 9876543210"
                    value={formData.phone_number}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone_number: e.target.value }))}
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus:outline-none focus:border-govblue-500 transition font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">District Name</label>
                  <select
                    value={formData.district_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, district_id: e.target.value }))}
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus:outline-none focus:border-govblue-500 transition"
                  >
                    <option value="">No District</option>
                    {districts.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-4">
                <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">Departmental Setup</div>
                
                {/* Department */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Department</label>
                  <select
                    value={formData.department_id}
                    onChange={(e) => handleFormDeptChange(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus:outline-none focus:border-govblue-500 transition"
                  >
                    <option value="">No Department</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                {/* Organisation */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Organisation</label>
                  <select
                    value={formData.organisation_id}
                    disabled={!formData.department_id || formOrganisations.length === 0}
                    onChange={(e) => handleFormOrgChange(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus:outline-none focus:border-govblue-500 disabled:opacity-60 transition"
                  >
                    <option value="">No Organisation</option>
                    {formOrganisations.map(org => (
                      <option key={org.id} value={org.id}>{org.name}</option>
                    ))}
                  </select>
                </div>

                {/* Office */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Office</label>
                  <select
                    value={formData.office_id}
                    disabled={!formData.organisation_id || formOffices.length === 0}
                    onChange={(e) => setFormData(prev => ({ ...prev, office_id: e.target.value }))}
                    className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus:outline-none focus:border-govblue-500 disabled:opacity-60 transition"
                  >
                    <option value="">No Office</option>
                    {formOffices.map(o => (
                      <option key={o.id} value={o.id}>{o.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </form>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2 px-6 py-4 bg-slate-50 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                onClick={handleFormSubmit}
                disabled={submitting}
                className="flex items-center gap-1.5 px-4 py-2 bg-govblue-600 hover:bg-govblue-700 text-black rounded-lg text-xs font-semibold shadow-sm disabled:opacity-50 transition"
              >
                {submitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                {formData.id ? 'Save Changes' : 'Register Employee'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteConfirmOpen}
        type="danger"
        title="Delete Employee"
        message={`Are you sure you want to delete employee ${employeeToDelete?.name} (${employeeToDelete?.code})? This action will permanently remove this employee from the directory and cannot be undone.`}
        confirmText="Permanently Delete"
        cancelText="Cancel"
        onConfirm={handleConfirmDelete}
        onCancel={() => { setDeleteConfirmOpen(false); setEmployeeToDelete(null); }}
      />

    </div>
  );
};

export default Employees;
