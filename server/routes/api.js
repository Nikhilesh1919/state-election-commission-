const express = require('express');
const router = express.Router();

const masterDataController = require('../controllers/masterData.controller');
const electionController = require('../controllers/election.controller');
const roleController = require('../controllers/role.controller');
const districtController = require('../controllers/district.controller');
const subdivisionController = require('../controllers/subdivision.controller');
const constituencyController = require('../controllers/constituency.controller');
const departmentController = require('../controllers/department.controller');
const organisationController = require('../controllers/organisation.controller');
const officeController = require('../controllers/office.controller');
const employeeController = require('../controllers/employee.controller');
const roleAssignmentController = require('../controllers/roleAssignment.controller');
const auditLogController = require('../controllers/auditLog.controller');

// Health check
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    mode: process.env.USE_MOCK_DATA === 'true' ? 'MOCK' : 'POSTGRESQL'
  });
});

// Elections
router.get('/elections', electionController.getAllElections);
router.post('/elections', electionController.createElection);
router.put('/elections/:id', electionController.updateElection);
router.delete('/elections/:id', electionController.deleteElection);

// Roles
router.get('/roles', roleController.getAllRoles);

// Districts
router.get('/districts', districtController.getAllDistricts);

// Subdivisions
router.get('/subdivisions/:districtId', subdivisionController.getSubdivisionsByDistrict);

// Constituencies
router.get('/constituencies/:subdivisionId', constituencyController.getConstituenciesBySubdivision);

// Departments
router.get('/departments', departmentController.getAllDepartments);

// Organisations (needed for workflow)
router.get('/organisations', organisationController.getAllOrganisations);

// Offices
router.get('/offices', officeController.getAllOffices);

// Employees
router.get('/employees', employeeController.getAllEmployees);
router.get('/employees/:id', employeeController.getEmployeeById);
router.post('/employees', employeeController.createEmployee);
router.put('/employees/:id', employeeController.updateEmployee);
router.delete('/employees/:id', employeeController.deleteEmployee);

// Role Assignments (supports list queries, creations, edits, and deletions)
router.get('/role-assignments', roleAssignmentController.getAssignments);
router.get('/role-assignment', roleAssignmentController.getAssignments); // fallback
router.post('/role-assignment', roleAssignmentController.createAssignment);
router.put('/role-assignment/:id', roleAssignmentController.updateAssignment);
router.delete('/role-assignment/:id', roleAssignmentController.deleteAssignment);

// Audit Logs
router.get('/audit-logs', auditLogController.getAuditLogs);

// Reports - Summary endpoint (aggregates from existing services)
router.get('/reports/summary', async (req, res) => {
  try {
    const [elections, allAssignments, pendingAssignments, approvedAssignments, auditLogs] = await Promise.all([
      require('../services/election.service').getAllElections(),
      require('../services/roleAssignment.service').getAssignments(null),
      require('../services/roleAssignment.service').getAssignments('PENDING'),
      require('../services/roleAssignment.service').getAssignments('APPROVED'),
      require('../services/auditLog.service').getAuditLogs(),
    ]);
    return res.status(200).json({
      success: true,
      data: {
        totalElections: elections.length,
        totalAssignments: allAssignments.length,
        pendingAssignments: pendingAssignments.length,
        approvedAssignments: approvedAssignments.length,
        totalAuditEvents: auditLogs.length,
        recentAuditLogs: auditLogs.slice(0, 10),
        elections,
      }
    });
  } catch (err) {
    console.error('Reports summary error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Generic Master Data Management
router.get('/master/:entity', masterDataController.getAll);
router.post('/master/:entity', masterDataController.create);
router.put('/master/:entity/:id', masterDataController.update);
router.delete('/master/:entity/:id', masterDataController.delete);

module.exports = router;
