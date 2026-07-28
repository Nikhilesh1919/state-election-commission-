const db = require('../config/db');
const { readMockFile, writeMockFile } = require('../utils/mockDb');
const auditLogService = require('./auditLog.service');

const useMockData = process.env.USE_MOCK_DATA === 'true';

class EmployeeService {
  async getAllEmployees(filters = {}) {
    const page = parseInt(filters.page || 1, 10);
    const limit = parseInt(filters.limit || 10, 10);
    const offset = (page - 1) * limit;

    const {
      officeId,
      departmentId,
      organisationId,
      districtId,
      excludeElectionId,
      search,
      sortBy = 'name',
      sortOrder = 'asc'
    } = filters;

    if (useMockData) {
      let employees = readMockFile('employees.json');
      const departments = readMockFile('departments.json');
      const offices = readMockFile('offices.json');
      const districts = readMockFile('districts.json');
      const organisations = readMockFile('organisations.json');

      // Populate joined fields
      employees = employees.map(emp => {
        const dept = departments.find(d => d.id === emp.department_id);
        const office = offices.find(o => o.id === emp.office_id);
        const dist = districts.find(d => d.id === emp.district_id);
        const org = organisations.find(o => o.id === emp.organisation_id);

        return {
          ...emp,
          department_name: dept ? dept.name : '',
          office_name: office ? office.name : '',
          district_name: dist ? dist.name : '',
          organisation_name: org ? org.name : ''
        };
      });

      // Apply Filters
      if (officeId) {
        employees = employees.filter(emp => emp.office_id === parseInt(officeId, 10));
      }
      if (departmentId) {
        employees = employees.filter(emp => emp.department_id === parseInt(departmentId, 10));
      }
      if (organisationId) {
        employees = employees.filter(emp => emp.organisation_id === parseInt(organisationId, 10));
      }
      if (districtId) {
        employees = employees.filter(emp => emp.district_id === parseInt(districtId, 10));
      }
      if (excludeElectionId) {
        const assignments = readMockFile('role_assignments.json');
        const assignedEmpIds = assignments
          .filter(ra => ra.election_id === parseInt(excludeElectionId, 10) && ra.status !== 'REJECTED')
          .map(ra => ra.employee_id);
        employees = employees.filter(emp => !assignedEmpIds.includes(emp.id));
      }
      if (search) {
        const query = search.toLowerCase();
        employees = employees.filter(emp => 
          (emp.name && emp.name.toLowerCase().includes(query)) ||
          (emp.code && emp.code.toLowerCase().includes(query)) ||
          (emp.designation && emp.designation.toLowerCase().includes(query)) ||
          (emp.phone_number && emp.phone_number.includes(query))
        );
      }

      // Apply Sorting
      employees.sort((a, b) => {
        let valA = a[sortBy] || '';
        let valB = b[sortBy] || '';

        // Handle joined names for sorting
        if (sortBy === 'department') valA = a.department_name;
        if (sortBy === 'department') valB = b.department_name;
        if (sortBy === 'office') valA = a.office_name;
        if (sortBy === 'office') valB = b.office_name;
        if (sortBy === 'district') valA = a.district_name;
        if (sortBy === 'district') valB = b.district_name;

        if (typeof valA === 'string') {
          return sortOrder.toLowerCase() === 'desc' 
            ? valB.localeCompare(valA) 
            : valA.localeCompare(valB);
        } else {
          return sortOrder.toLowerCase() === 'desc' 
            ? valB - valA 
            : valA - valB;
        }
      });

      const total = employees.length;
      const paginatedEmployees = employees.slice(offset, offset + limit);

      return {
        employees: paginatedEmployees,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      };

    } else {
      // PostgreSQL query execution
      let queryText = `
        SELECT e.*, d.name AS department_name, o.name AS office_name, dist.name AS district_name, org.name AS organisation_name
        FROM employees e
        LEFT JOIN departments d ON e.department_id = d.id
        LEFT JOIN organisations org ON e.organisation_id = org.id
        LEFT JOIN offices o ON e.office_id = o.id
        LEFT JOIN districts dist ON e.district_id = dist.id
        WHERE 1=1
      `;
      const queryParams = [];
      let paramIndex = 1;

      if (officeId) {
        queryText += ` AND e.office_id = $${paramIndex}`;
        queryParams.push(parseInt(officeId, 10));
        paramIndex++;
      }
      if (departmentId) {
        queryText += ` AND e.department_id = $${paramIndex}`;
        queryParams.push(parseInt(departmentId, 10));
        paramIndex++;
      }
      if (organisationId) {
        queryText += ` AND e.organisation_id = $${paramIndex}`;
        queryParams.push(parseInt(organisationId, 10));
        paramIndex++;
      }
      if (districtId) {
        queryText += ` AND e.district_id = $${paramIndex}`;
        queryParams.push(parseInt(districtId, 10));
        paramIndex++;
      }
      if (excludeElectionId) {
        queryText += ` AND e.id NOT IN (SELECT employee_id FROM role_assignments WHERE election_id = $${paramIndex} AND status != 'REJECTED')`;
        queryParams.push(parseInt(excludeElectionId, 10));
        paramIndex++;
      }
      if (search) {
        queryText += ` AND (LOWER(e.name) LIKE $${paramIndex} OR LOWER(e.code) LIKE $${paramIndex} OR LOWER(e.designation) LIKE $${paramIndex} OR e.phone_number LIKE $${paramIndex})`;
        queryParams.push(`%${search.toLowerCase()}%`);
        paramIndex++;
      }

      // Add Count Query before pagination
      const countQueryText = `SELECT COUNT(*) FROM (${queryText}) AS temp`;
      const countRes = await db.query(countQueryText, queryParams);
      const total = parseInt(countRes.rows[0].count, 10);

      // Validate/Map order column
      let orderCol = 'e.name';
      if (sortBy === 'code') orderCol = 'e.code';
      if (sortBy === 'designation') orderCol = 'e.designation';
      if (sortBy === 'department') orderCol = 'd.name';
      if (sortBy === 'office') orderCol = 'o.name';
      if (sortBy === 'district') orderCol = 'dist.name';

      const dir = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
      queryText += ` ORDER BY ${orderCol} ${dir}`;

      // Pagination limits
      queryText += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      queryParams.push(limit, offset);

      const res = await db.query(queryText, queryParams);

      return {
        employees: res.rows,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      };
    }
  }

  async getEmployeeById(id) {
    const employeeId = parseInt(id, 10);
    if (useMockData) {
      const employees = readMockFile('employees.json');
      const emp = employees.find(e => e.id === employeeId);
      if (!emp) {
        throw new Error('Employee not found');
      }
      const departments = readMockFile('departments.json');
      const offices = readMockFile('offices.json');
      const districts = readMockFile('districts.json');
      const organisations = readMockFile('organisations.json');

      const dept = departments.find(d => d.id === emp.department_id);
      const office = offices.find(o => o.id === emp.office_id);
      const dist = districts.find(d => d.id === emp.district_id);
      const org = organisations.find(o => o.id === emp.organisation_id);

      return {
        ...emp,
        department_name: dept ? dept.name : '',
        office_name: office ? office.name : '',
        district_name: dist ? dist.name : '',
        organisation_name: org ? org.name : ''
      };
    } else {
      const queryText = `
        SELECT e.*, d.name AS department_name, o.name AS office_name, dist.name AS district_name, org.name AS organisation_name
        FROM employees e
        LEFT JOIN departments d ON e.department_id = d.id
        LEFT JOIN organisations org ON e.organisation_id = org.id
        LEFT JOIN offices o ON e.office_id = o.id
        LEFT JOIN districts dist ON e.district_id = dist.id
        WHERE e.id = $1
      `;
      const res = await db.query(queryText, [employeeId]);
      if (res.rows.length === 0) {
        throw new Error('Employee not found');
      }
      return res.rows[0];
    }
  }

  async createEmployee(data, ipAddress = '127.0.0.1') {
    const { name, code, designation, department_id, organisation_id, office_id, district_id, phone_number } = data;
    if (!name || !code || !designation) {
      throw new Error('Name, code, and designation are required.');
    }

    if (useMockData) {
      const employees = readMockFile('employees.json');
      const exists = employees.some(e => e.code.toLowerCase() === code.toLowerCase());
      if (exists) {
        throw new Error(`Employee with code ${code} already exists.`);
      }

      const newEmployee = {
        id: employees.length > 0 ? Math.max(...employees.map(e => e.id)) + 1 : 1,
        name,
        code,
        designation,
        department_id: department_id ? parseInt(department_id, 10) : null,
        organisation_id: organisation_id ? parseInt(organisation_id, 10) : null,
        office_id: office_id ? parseInt(office_id, 10) : null,
        district_id: district_id ? parseInt(district_id, 10) : null,
        phone_number: phone_number || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      employees.push(newEmployee);
      writeMockFile('employees.json', employees);

      await auditLogService.createAuditLog(
        'EMPLOYEE_CREATED',
        `Created employee ${name} (${code}).`,
        ipAddress
      );

      return newEmployee;
    } else {
      const checkRes = await db.query('SELECT id FROM employees WHERE LOWER(code) = LOWER($1)', [code]);
      if (checkRes.rows.length > 0) {
        throw new Error(`Employee with code ${code} already exists.`);
      }

      const queryText = `
        INSERT INTO employees 
          (name, code, designation, department_id, organisation_id, office_id, district_id, phone_number, created_at, updated_at)
        VALUES 
          ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
        RETURNING *
      `;
      const res = await db.query(queryText, [
        name,
        code,
        designation,
        department_id ? parseInt(department_id, 10) : null,
        organisation_id ? parseInt(organisation_id, 10) : null,
        office_id ? parseInt(office_id, 10) : null,
        district_id ? parseInt(district_id, 10) : null,
        phone_number || null
      ]);

      await auditLogService.createAuditLog(
        'EMPLOYEE_CREATED',
        `Created employee ${name} (${code}).`,
        ipAddress
      );

      return res.rows[0];
    }
  }

  async updateEmployee(id, data, ipAddress = '127.0.0.1') {
    const employeeId = parseInt(id, 10);
    const { name, code, designation, department_id, organisation_id, office_id, district_id, phone_number } = data;

    if (useMockData) {
      const employees = readMockFile('employees.json');
      const idx = employees.findIndex(e => e.id === employeeId);
      if (idx === -1) {
        throw new Error('Employee not found');
      }

      const existingEmp = employees[idx];

      if (code && code.toLowerCase() !== existingEmp.code.toLowerCase()) {
        const exists = employees.some(e => e.code.toLowerCase() === code.toLowerCase() && e.id !== employeeId);
        if (exists) {
          throw new Error(`Employee with code ${code} already exists.`);
        }
      }

      const updatedEmp = {
        ...existingEmp,
        name: name !== undefined ? name : existingEmp.name,
        code: code !== undefined ? code : existingEmp.code,
        designation: designation !== undefined ? designation : existingEmp.designation,
        department_id: department_id !== undefined ? (department_id ? parseInt(department_id, 10) : null) : existingEmp.department_id,
        organisation_id: organisation_id !== undefined ? (organisation_id ? parseInt(organisation_id, 10) : null) : existingEmp.organisation_id,
        office_id: office_id !== undefined ? (office_id ? parseInt(office_id, 10) : null) : existingEmp.office_id,
        district_id: district_id !== undefined ? (district_id ? parseInt(district_id, 10) : null) : existingEmp.district_id,
        phone_number: phone_number !== undefined ? (phone_number || null) : existingEmp.phone_number,
        updated_at: new Date().toISOString()
      };

      employees[idx] = updatedEmp;
      writeMockFile('employees.json', employees);

      await auditLogService.createAuditLog(
        'EMPLOYEE_UPDATED',
        `Updated employee ${updatedEmp.name} (${updatedEmp.code}).`,
        ipAddress
      );

      return updatedEmp;
    } else {
      const currentRes = await db.query('SELECT * FROM employees WHERE id = $1', [employeeId]);
      if (currentRes.rows.length === 0) {
        throw new Error('Employee not found');
      }
      const existingEmp = currentRes.rows[0];

      if (code && code.toLowerCase() !== existingEmp.code.toLowerCase()) {
        const checkRes = await db.query('SELECT id FROM employees WHERE LOWER(code) = LOWER($1) AND id <> $2', [code, employeeId]);
        if (checkRes.rows.length > 0) {
          throw new Error(`Employee with code ${code} already exists.`);
        }
      }

      const updatedFields = {
        name: name !== undefined ? name : existingEmp.name,
        code: code !== undefined ? code : existingEmp.code,
        designation: designation !== undefined ? designation : existingEmp.designation,
        department_id: department_id !== undefined ? (department_id ? parseInt(department_id, 10) : null) : existingEmp.department_id,
        organisation_id: organisation_id !== undefined ? (organisation_id ? parseInt(organisation_id, 10) : null) : existingEmp.organisation_id,
        office_id: office_id !== undefined ? (office_id ? parseInt(office_id, 10) : null) : existingEmp.office_id,
        district_id: district_id !== undefined ? (district_id ? parseInt(district_id, 10) : null) : existingEmp.district_id,
        phone_number: phone_number !== undefined ? (phone_number || null) : existingEmp.phone_number
      };

      const queryText = `
        UPDATE employees 
        SET 
          name = $1, 
          code = $2, 
          designation = $3, 
          department_id = $4, 
          organisation_id = $5, 
          office_id = $6, 
          district_id = $7, 
          phone_number = $8,
          updated_at = NOW()
        WHERE id = $9 
        RETURNING *
      `;
      const res = await db.query(queryText, [
        updatedFields.name,
        updatedFields.code,
        updatedFields.designation,
        updatedFields.department_id,
        updatedFields.organisation_id,
        updatedFields.office_id,
        updatedFields.district_id,
        updatedFields.phone_number,
        employeeId
      ]);

      await auditLogService.createAuditLog(
        'EMPLOYEE_UPDATED',
        `Updated employee ${updatedFields.name} (${updatedFields.code}).`,
        ipAddress
      );

      return res.rows[0];
    }
  }

  async deleteEmployee(id, ipAddress = '127.0.0.1') {
    const employeeId = parseInt(id, 10);

    if (useMockData) {
      const employees = readMockFile('employees.json');
      const idx = employees.findIndex(e => e.id === employeeId);
      if (idx === -1) {
        throw new Error('Employee not found');
      }
      const deletedEmp = employees[idx];

      employees.splice(idx, 1);
      writeMockFile('employees.json', employees);

      await auditLogService.createAuditLog(
        'EMPLOYEE_DELETED',
        `Deleted employee ${deletedEmp.name} (${deletedEmp.code}).`,
        ipAddress
      );

      return deletedEmp;
    } else {
      const currentRes = await db.query('SELECT * FROM employees WHERE id = $1', [employeeId]);
      if (currentRes.rows.length === 0) {
        throw new Error('Employee not found');
      }
      const deletedEmp = currentRes.rows[0];

      await db.query('DELETE FROM employees WHERE id = $1', [employeeId]);

      await auditLogService.createAuditLog(
        'EMPLOYEE_DELETED',
        `Deleted employee ${deletedEmp.name} (${deletedEmp.code}).`,
        ipAddress
      );

      return deletedEmp;
    }
  }
}

module.exports = new EmployeeService();
