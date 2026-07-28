const http = require('http');

const PORT = 5000;
const BASE_URL = `http://localhost:${PORT}`;

function makeRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: PORT,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    if (body) {
      options.headers['Content-Length'] = Buffer.byteLength(JSON.stringify(body));
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ statusCode: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ statusCode: res.statusCode, body: data });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('Starting GEMS API Test Suite...');
  let testsFailed = 0;
  let testsPassed = 0;

  async function assertTest(name, promise) {
    try {
      const res = await promise;
      if (res.statusCode >= 200 && res.statusCode < 300 && (res.body.success || res.body.status === 'UP')) {
        console.log(`[PASS] ${name} (${res.statusCode})`);
        testsPassed++;
        return res;
      } else {
        console.error(`[FAIL] ${name} (Status: ${res.statusCode}, Body:`, res.body, ')');
        testsFailed++;
        return res;
      }
    } catch (err) {
      console.error(`[FAIL] ${name} (Error:`, err.message, ')');
      testsFailed++;
      return null;
    }
  }

  // 1. Health Check
  await assertTest('GET /health', makeRequest('GET', '/health'));

  // 2. GET Elections
  const elecRes = await assertTest('GET /api/elections', makeRequest('GET', '/api/elections'));

  // 3. GET Roles
  const rolesRes = await assertTest('GET /api/roles', makeRequest('GET', '/api/roles'));

  // 4. GET Districts
  await assertTest('GET /api/districts', makeRequest('GET', '/api/districts'));

  // 5. GET Subdivisions for District 1
  await assertTest('GET /api/subdivisions/1', makeRequest('GET', '/api/subdivisions/1'));

  // 6. GET Constituencies for Subdivision 1
  await assertTest('GET /api/constituencies/1', makeRequest('GET', '/api/constituencies/1'));

  // 7. GET Departments
  await assertTest('GET /api/departments', makeRequest('GET', '/api/departments'));

  // 8. GET Organisations
  await assertTest('GET /api/organisations', makeRequest('GET', '/api/organisations'));

  // 9. GET Offices
  await assertTest('GET /api/offices', makeRequest('GET', '/api/offices'));

  // 10. GET Employees
  const empRes = await assertTest('GET /api/employees', makeRequest('GET', '/api/employees'));

  // 10a. POST Create Employee
  const uniqueCode = `EMPTEST_${Date.now().toString().slice(-4)}`;
  const createEmpRes = await assertTest('POST /api/employees', makeRequest('POST', '/api/employees', {
    name: 'Test Employee Name',
    code: uniqueCode,
    designation: 'Temporary Officer',
    department_id: 1,
    organisation_id: 1,
    office_id: 1,
    district_id: 1,
    phone_number: '9123456789'
  }));

  let createdEmpId = null;
  if (createEmpRes && createEmpRes.body && createEmpRes.body.data) {
    createdEmpId = createEmpRes.body.data.id;
  }

  // 10b. POST Create Employee Duplicate Code (should FAIL)
  if (createdEmpId) {
    try {
      const dupRes = await makeRequest('POST', '/api/employees', {
        name: 'Duplicate Employee',
        code: uniqueCode,
        designation: 'Officer'
      });
      if (dupRes.statusCode === 400 && !dupRes.body.success) {
        console.log(`[PASS] POST /api/employees (Duplicate Check) (${dupRes.statusCode})`);
        testsPassed++;
      } else {
        console.error(`[FAIL] POST /api/employees (Duplicate Check) (Status: ${dupRes.statusCode}, Body:`, dupRes.body, ')');
        testsFailed++;
      }
    } catch (e) {
      console.error(`[FAIL] POST /api/employees (Duplicate Check) (Error:`, e.message, ')');
      testsFailed++;
    }
  }

  // 10c. GET Employee By ID
  if (createdEmpId) {
    await assertTest(`GET /api/employees/${createdEmpId}`, makeRequest('GET', `/api/employees/${createdEmpId}`));
  }

  // 10d. PUT Update Employee
  if (createdEmpId) {
    await assertTest(`PUT /api/employees/${createdEmpId}`, makeRequest('PUT', `/api/employees/${createdEmpId}`, {
      name: 'Test Employee Updated',
      designation: 'Senior Temporary Officer',
      phone_number: '9123456700'
    }));
  }

  // 10e. DELETE Delete Employee
  if (createdEmpId) {
    await assertTest(`DELETE /api/employees/${createdEmpId}`, makeRequest('DELETE', `/api/employees/${createdEmpId}`));
  }

  // 11. POST Create Role Assignment
  let testElectionId = 1;
  if (elecRes && elecRes.body && elecRes.body.data && elecRes.body.data.length > 0) {
    testElectionId = elecRes.body.data[0].id;
  }

  let testRoleId = 2;
  if (rolesRes && rolesRes.body && rolesRes.body.data && rolesRes.body.data.length > 1) {
    testRoleId = rolesRes.body.data[1].id;
  } else if (rolesRes && rolesRes.body && rolesRes.body.data && rolesRes.body.data.length > 0) {
    testRoleId = rolesRes.body.data[0].id;
  }

  let testEmployeeIds = [1, 2];
  if (empRes && empRes.body && empRes.body.employees && empRes.body.employees.length >= 2) {
    testEmployeeIds = [empRes.body.employees[0].id, empRes.body.employees[1].id];
  }

  const assignRes = await assertTest('POST /api/role-assignment', makeRequest('POST', '/api/role-assignment', {
    electionId: testElectionId,
    roleId: testRoleId,
    employeeIds: testEmployeeIds,
    districtId: 1,
    subdivisionId: 1,
    constituencyId: 1
  }));

  // 12. GET Assignments
  const getAssignRes = await assertTest('GET /api/role-assignments', makeRequest('GET', '/api/role-assignments'));
  let assignmentIdToUpdate = null;
  if (getAssignRes && getAssignRes.body && getAssignRes.body.data && getAssignRes.body.data.length > 0) {
    assignmentIdToUpdate = getAssignRes.body.data[0].id;
  }

  // 13. PUT Update Assignment (Approve)
  if (assignmentIdToUpdate) {
    await assertTest(`PUT /api/role-assignment/${assignmentIdToUpdate} (Approve)`, makeRequest('PUT', `/api/role-assignment/${assignmentIdToUpdate}`, {
      status: 'APPROVED'
    }));
  } else {
    console.log('[SKIP] PUT /api/role-assignment/:id (No assignment found)');
  }

  // 14. GET Approved Role Assignments
  await assertTest('GET /api/role-assignments?status=approved', makeRequest('GET', '/api/role-assignments?status=approved'));

  // 15. DELETE Revoke Role Assignment
  if (assignmentIdToUpdate) {
    await assertTest(`DELETE /api/role-assignment/${assignmentIdToUpdate}`, makeRequest('DELETE', `/api/role-assignment/${assignmentIdToUpdate}`));
  } else {
    console.log('[SKIP] DELETE /api/role-assignment/:id');
  }

  // 16. GET Audit Logs
  await assertTest('GET /api/audit-logs', makeRequest('GET', '/api/audit-logs'));

  console.log(`\nGEMS API Test Results: ${testsPassed} Passed, ${testsFailed} Failed.`);
  process.exit(testsFailed > 0 ? 1 : 0);
}

// Start Server and Run Tests
const app = require('./server');
// Note: server already starts listening in server.js, but since it exports app,
// we just delay our runTests a bit to make sure it's active.
setTimeout(() => {
  runTests();
}, 2000);
