const db = require('../config/db');
const { readMockFile, writeMockFile } = require('../utils/mockDb');
const auditLogService = require('./auditLog.service');

const useMockData = process.env.USE_MOCK_DATA === 'true';

class RoleAssignmentService {
  async getAssignments(status) {
    if (useMockData) {
      const assignments = readMockFile('role_assignments.json');
      const elections = readMockFile('elections.json');
      const roles = readMockFile('roles.json');
      const employees = readMockFile('employees.json');
      const districts = readMockFile('districts.json');
      const subdivisions = readMockFile('subdivisions.json');
      const constituencies = readMockFile('constituencies.json');

      const filtered = status 
        ? assignments.filter(ra => ra.status.toUpperCase() === status.toUpperCase())
        : assignments;

      const joined = filtered.map(ra => {
        const election = elections.find(e => e.id === ra.election_id);
        const role = roles.find(r => r.id === ra.role_id);
        const employee = employees.find(emp => emp.id === ra.employee_id);
        const district = districts.find(d => d.id === ra.district_id);
        const subdiv = subdivisions.find(s => s.id === ra.subdivision_id);
        const constituency = constituencies.find(c => c.id === ra.constituency_id);

        return {
          ...ra,
          election_name: election ? election.name : '',
          role_name: role ? role.name : '',
          employee_name: employee ? employee.name : 'Unknown Employee',
          employee_code: employee ? employee.code : '',
          employee_designation: employee ? employee.designation : '',
          district_name: district ? district.name : '',
          subdivision_name: subdiv ? subdiv.name : '',
          constituency_name: constituency ? constituency.name : ''
        };
      });

      return joined.reverse(); // Newest first
    } else {
      const queryText = `
        SELECT ra.*,
               e.name AS election_name,
               r.name AS role_name,
               emp.name AS employee_name,
               emp.code AS employee_code,
               emp.designation AS employee_designation,
               d.name AS district_name,
               s.name AS subdivision_name,
               c.name AS constituency_name
        FROM role_assignments ra
        JOIN elections e ON ra.election_id = e.id
        JOIN roles r ON ra.role_id = r.id
        JOIN employees emp ON ra.employee_id = emp.id
        LEFT JOIN districts d ON ra.district_id = d.id
        LEFT JOIN subdivisions s ON ra.subdivision_id = s.id
        LEFT JOIN constituencies c ON ra.constituency_id = c.id
        ${status ? 'WHERE UPPER(ra.status) = UPPER($1)' : ''}
        ORDER BY ra.updated_at DESC
      `;
      const params = status ? [status] : [];
      const res = await db.query(queryText, params);
      return res.rows;
    }
  }

  async createAssignment(data, ipAddress = '127.0.0.1') {
    const { electionId, roleId, employeeIds, districtId, subdivisionId, constituencyId } = data;
    const empIds = Array.isArray(employeeIds) ? employeeIds : [data.employeeId];

    if (!electionId || !roleId || empIds.length === 0) {
      throw new Error('Missing required fields for role assignment.');
    }

    const createdAssignments = [];

    if (useMockData) {
      const assignments = readMockFile('role_assignments.json');
      const elections = readMockFile('elections.json');
      const roles = readMockFile('roles.json');
      const employees = readMockFile('employees.json');

      const election = elections.find(e => e.id === parseInt(electionId, 10));
      const role = roles.find(r => r.id === parseInt(roleId, 10));

      for (const empId of empIds) {
        const employee = employees.find(emp => emp.id === parseInt(empId, 10));
        if (!employee) continue;

        // Check if this specific role at this specific location is already occupied in this election by someone else
        const occupied = assignments.find(ra => 
          ra.election_id === parseInt(electionId, 10) &&
          ra.role_id === parseInt(roleId, 10) &&
          (constituencyId ? ra.constituency_id === parseInt(constituencyId, 10) : 
           subdivisionId ? ra.subdivision_id === parseInt(subdivisionId, 10) : 
           districtId ? ra.district_id === parseInt(districtId, 10) : false) &&
          ra.employee_id !== employee.id &&
          ra.status !== 'REJECTED'
        );

        if (occupied) {
          const occEmployee = employees.find(emp => emp.id === occupied.employee_id);
          throw new Error(`The role "${role ? role.name : 'Selected Role'}" is already assigned to ${occEmployee ? occEmployee.name : 'another officer'} at this location for this election cycle.`);
        }

        // Check unique constraint: employee already assigned in election
        const existingIdx = assignments.findIndex(
          ra => ra.employee_id === employee.id && ra.election_id === parseInt(electionId, 10)
        );

        const now = new Date().toISOString();
        const assignmentRecord = {
          id: assignments.length > 0 ? Math.max(...assignments.map(ra => ra.id)) + 1 : 1,
          election_id: parseInt(electionId, 10),
          role_id: parseInt(roleId, 10),
          employee_id: employee.id,
          district_id: districtId ? parseInt(districtId, 10) : null,
          subdivision_id: subdivisionId ? parseInt(subdivisionId, 10) : null,
          constituency_id: constituencyId ? parseInt(constituencyId, 10) : null,
          status: 'PENDING',
          created_at: now,
          updated_at: now
        };

        if (existingIdx !== -1) {
          // Update existing assignment status and role
          assignments[existingIdx] = {
            ...assignments[existingIdx],
            role_id: parseInt(roleId, 10),
            status: 'PENDING',
            updated_at: now
          };
          assignmentRecord.id = assignments[existingIdx].id;
        } else {
          assignments.push(assignmentRecord);
        }

        createdAssignments.push(assignmentRecord);

        // Audit Log
        await auditLogService.createAuditLog(
          'ROLE_ASSIGNMENT_SUBMITTED',
          `Submitted role assignment for employee ${employee.name} (${employee.code}) as ${role ? role.name : 'Role'} in election ${election ? election.name : 'Election'}.`,
          ipAddress
        );
      }

      writeMockFile('role_assignments.json', assignments);
      return createdAssignments;
    } else {
      // PostgreSQL Transaction for bulk
      const client = db.pool ? await db.pool.connect() : null;
      if (!client) throw new Error('Database pool not available.');

      try {
        await client.query('BEGIN');
        
        // Retrieve Names for Auditing
        const elecRes = await client.query('SELECT name FROM elections WHERE id = $1', [electionId]);
        const electionName = elecRes.rows[0]?.name || 'Election';
        const roleRes = await client.query('SELECT name FROM roles WHERE id = $1', [roleId]);
        const roleName = roleRes.rows[0]?.name || 'Role';

        for (const empId of empIds) {
          // Check if this specific role at this specific location is already occupied in this election by someone else
          let checkOccupiedQuery = `
            SELECT ra.*, emp.name AS employee_name
            FROM role_assignments ra
            JOIN employees emp ON ra.employee_id = emp.id
            WHERE ra.election_id = $1 AND ra.role_id = $2 AND ra.employee_id != $3 AND ra.status != 'REJECTED'
          `;
          const checkParams = [electionId, roleId, empId];
          let paramIdx = 4;
          if (constituencyId) {
            checkOccupiedQuery += ` AND ra.constituency_id = $${paramIdx}`;
            checkParams.push(parseInt(constituencyId, 10));
          } else if (subdivisionId) {
            checkOccupiedQuery += ` AND ra.subdivision_id = $${paramIdx}`;
            checkParams.push(parseInt(subdivisionId, 10));
          } else if (districtId) {
            checkOccupiedQuery += ` AND ra.district_id = $${paramIdx}`;
            checkParams.push(parseInt(districtId, 10));
          }

          const occupiedRes = await client.query(checkOccupiedQuery, checkParams);
          if (occupiedRes.rows.length > 0) {
            throw new Error(`The role "${roleName}" is already assigned to ${occupiedRes.rows[0].employee_name} at this location for this election cycle.`);
          }

          const empRes = await client.query('SELECT name, code FROM employees WHERE id = $1', [empId]);
          const empName = empRes.rows[0]?.name || 'Employee';
          const empCode = empRes.rows[0]?.code || 'Code';

          // Insert or Update on unique constraint
          const insertQuery = `
            INSERT INTO role_assignments 
              (election_id, role_id, employee_id, district_id, subdivision_id, constituency_id, status, updated_at)
            VALUES 
              ($1, $2, $3, $4, $5, $6, 'PENDING', NOW())
            ON CONFLICT (employee_id, election_id) 
            DO UPDATE SET 
              role_id = EXCLUDED.role_id,
              status = 'PENDING',
              updated_at = NOW()
            RETURNING *
          `;
          const res = await client.query(insertQuery, [
            electionId, 
            roleId, 
            empId, 
            districtId || null, 
            subdivisionId || null, 
            constituencyId || null
          ]);

          createdAssignments.push(res.rows[0]);

          // Audit
          await auditLogService.createAuditLog(
            'ROLE_ASSIGNMENT_SUBMITTED',
            `Submitted role assignment for employee ${empName} (${empCode}) as ${roleName} in election ${electionName}.`,
            ipAddress
          );
        }

        await client.query('COMMIT');
        return createdAssignments;
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }
  }

  async updateAssignment(id, status, ipAddress = '127.0.0.1') {
    const assignmentId = parseInt(id, 10);
    const uppercaseStatus = status.toUpperCase();

    if (!['APPROVED', 'REJECTED', 'PENDING'].includes(uppercaseStatus)) {
      throw new Error('Invalid assignment status.');
    }

    if (useMockData) {
      const assignments = readMockFile('role_assignments.json');
      const idx = assignments.findIndex(ra => ra.id === assignmentId);
      if (idx === -1) throw new Error('Role assignment not found.');

      assignments[idx].status = uppercaseStatus;
      assignments[idx].updated_at = new Date().toISOString();

      const employee = readMockFile('employees.json').find(emp => emp.id === assignments[idx].employee_id);
      const role = readMockFile('roles.json').find(r => r.id === assignments[idx].role_id);

      const updatedRecord = assignments[idx];
      writeMockFile('role_assignments.json', assignments);

      // Audit Log
      await auditLogService.createAuditLog(
        `ROLE_ASSIGNMENT_${uppercaseStatus}`,
        `Role assignment of ${employee ? employee.name : 'Employee'} as ${role ? role.name : 'Role'} has been ${uppercaseStatus.toLowerCase()}.`,
        ipAddress
      );

      return updatedRecord;
    } else {
      // Get detail for audit
      const getDetailQuery = `
        SELECT ra.*, emp.name AS employee_name, r.name AS role_name
        FROM role_assignments ra
        JOIN employees emp ON ra.employee_id = emp.id
        JOIN roles r ON ra.role_id = r.id
        WHERE ra.id = $1
      `;
      const detailRes = await db.query(getDetailQuery, [assignmentId]);
      if (detailRes.rows.length === 0) throw new Error('Role assignment not found.');

      const detail = detailRes.rows[0];

      const res = await db.query(
        'UPDATE role_assignments SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
        [uppercaseStatus, assignmentId]
      );

      await auditLogService.createAuditLog(
        `ROLE_ASSIGNMENT_${uppercaseStatus}`,
        `Role assignment of ${detail.employee_name} as ${detail.role_name} has been ${uppercaseStatus.toLowerCase()}.`,
        ipAddress
      );

      return res.rows[0];
    }
  }

  async deleteAssignment(id, ipAddress = '127.0.0.1') {
    const assignmentId = parseInt(id, 10);

    if (useMockData) {
      const assignments = readMockFile('role_assignments.json');
      const idx = assignments.findIndex(ra => ra.id === assignmentId);
      if (idx === -1) throw new Error('Role assignment not found.');

      const employee = readMockFile('employees.json').find(emp => emp.id === assignments[idx].employee_id);
      const role = readMockFile('roles.json').find(r => r.id === assignments[idx].role_id);
      const assignmentToDelete = assignments[idx];

      assignments.splice(idx, 1);
      writeMockFile('role_assignments.json', assignments);

      // Audit Log
      await auditLogService.createAuditLog(
        'ROLE_ASSIGNMENT_REVOKED',
        `Revoked/Deleted role assignment of ${employee ? employee.name : 'Employee'} as ${role ? role.name : 'Role'}.`,
        ipAddress
      );

      return assignmentToDelete;
    } else {
      // Get detail for audit
      const getDetailQuery = `
        SELECT ra.*, emp.name AS employee_name, r.name AS role_name
        FROM role_assignments ra
        JOIN employees emp ON ra.employee_id = emp.id
        JOIN roles r ON ra.role_id = r.id
        WHERE ra.id = $1
      `;
      const detailRes = await db.query(getDetailQuery, [assignmentId]);
      if (detailRes.rows.length === 0) throw new Error('Role assignment not found.');

      const detail = detailRes.rows[0];

      await db.query('DELETE FROM role_assignments WHERE id = $1', [assignmentId]);

      await auditLogService.createAuditLog(
        'ROLE_ASSIGNMENT_REVOKED',
        `Revoked/Deleted role assignment of ${detail.employee_name} as ${detail.role_name}.`,
        ipAddress
      );

      return detail;
    }
  }
}

module.exports = new RoleAssignmentService();
