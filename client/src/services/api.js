import axios from 'axios';

// The Vite dev server will proxy this to http://localhost:5000/api
const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // System
  getHealth: () => apiClient.get('/health').then(res => res.data),

  // Elections
  getElections: () => apiClient.get('/elections').then(res => res.data),
  createElection: (data) => apiClient.post('/elections', data).then(res => res.data),
  updateElection: (id, data) => apiClient.put(`/elections/${id}`, data).then(res => res.data),
  deleteElection: (id) => apiClient.delete(`/elections/${id}`).then(res => res.data),

  // Roles
  getRoles: () => apiClient.get('/roles').then(res => res.data),

  // Districts
  getDistricts: () => apiClient.get('/districts').then(res => res.data),

  // Subdivisions
  getSubdivisions: (districtId) => apiClient.get(`/subdivisions/${districtId}`).then(res => res.data),

  // Constituencies
  getConstituencies: (subdivisionId) => apiClient.get(`/constituencies/${subdivisionId}`).then(res => res.data),

  // Departments
  getDepartments: () => apiClient.get('/departments').then(res => res.data),

  // Organisations
  getOrganisations: (departmentId) => {
    const url = departmentId ? `/organisations?departmentId=${departmentId}` : '/organisations';
    return apiClient.get(url).then(res => res.data);
  },

  // Offices
  getOffices: (organisationId, districtId) => {
    let url = '/offices';
    const params = [];
    if (organisationId) params.push(`organisationId=${organisationId}`);
    if (districtId) params.push(`districtId=${districtId}`);
    if (params.length > 0) url += `?${params.join('&')}`;
    return apiClient.get(url).then(res => res.data);
  },

  // Employees
  getEmployees: (params = {}) => {
    return apiClient.get('/employees', { params }).then(res => res.data);
  },

  getEmployeeById: (id) => {
    return apiClient.get(`/employees/${id}`).then(res => res.data);
  },

  createEmployee: (data) => {
    return apiClient.post('/employees', data).then(res => res.data);
  },

  updateEmployee: (id, data) => {
    return apiClient.put(`/employees/${id}`, data).then(res => res.data);
  },

  deleteEmployee: (id) => {
    return apiClient.delete(`/employees/${id}`).then(res => res.data);
  },

  // Role Assignments
  getRoleAssignments: (status) => {
    const url = status ? `/role-assignments?status=${status}` : '/role-assignments';
    return apiClient.get(url).then(res => res.data);
  },

  createRoleAssignment: (data) => {
    return apiClient.post('/role-assignment', data).then(res => res.data);
  },

  updateRoleAssignment: (id, status) => {
    return apiClient.put(`/role-assignment/${id}`, { status }).then(res => res.data);
  },

  deleteRoleAssignment: (id) => {
    return apiClient.delete(`/role-assignment/${id}`).then(res => res.data);
  },

  // Audit Logs
  getAuditLogs: () => apiClient.get('/audit-logs').then(res => res.data),

  // Reports
  getReportsSummary: () => apiClient.get('/reports/summary').then(res => res.data),

  // Generic Master Data CRUD
  getMasterData: (entity) => apiClient.get(`/master/${entity}`).then(res => res.data),
  createMasterData: (entity, data) => apiClient.post(`/master/${entity}`, data).then(res => res.data),
  updateMasterData: (entity, id, data) => apiClient.put(`/master/${entity}/${id}`, data).then(res => res.data),
  deleteMasterData: (entity, id) => apiClient.delete(`/master/${entity}/${id}`).then(res => res.data),
};

export default apiClient;
