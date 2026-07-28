const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Initialize PG Pool
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'erms',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '2004',
});

const mockDir = path.resolve(__dirname, '../database/mock-data');

function writeMock(filename, data) {
  const filePath = path.join(mockDir, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  console.log(`Seeded mock file: ${filename}`);
}

async function seed() {
  console.log('Starting seed process for TRIPURA based data...');

  // 1. Data Definitions
  const districts = [
    { id: 1, name: 'West Tripura', state: 'Tripura' },
    { id: 2, name: 'South Tripura', state: 'Tripura' },
    { id: 3, name: 'North Tripura', state: 'Tripura' },
    { id: 4, name: 'Dhalai', state: 'Tripura' },
    { id: 5, name: 'Unakoti', state: 'Tripura' },
    { id: 6, name: 'Khowai', state: 'Tripura' },
    { id: 7, name: 'Gomati', state: 'Tripura' },
    { id: 8, name: 'Sepahijala', state: 'Tripura' },
  ];

  const subdivisions = [
    { id: 1, name: 'Sadar', district_id: 1 },
    { id: 2, name: 'Mohanpur', district_id: 1 },
    { id: 3, name: 'Jirania', district_id: 1 },
    { id: 4, name: 'Belonia', district_id: 2 },
    { id: 5, name: 'Sabroom', district_id: 2 },
    { id: 6, name: 'Santirbazar', district_id: 2 },
    { id: 7, name: 'Dharmanagar', district_id: 3 },
    { id: 8, name: 'Panisagar', district_id: 3 },
    { id: 9, name: 'Kanchanpur', district_id: 3 },
    { id: 10, name: 'Ambassa', district_id: 4 },
    { id: 11, name: 'Kamalpur', district_id: 4 },
    { id: 12, name: 'Gandacharra', district_id: 4 },
    { id: 13, name: 'Kailashahar', district_id: 5 },
    { id: 14, name: 'Kumarghat', district_id: 5 },
    { id: 15, name: 'Khowai', district_id: 6 },
    { id: 16, name: 'Teliamura', district_id: 6 },
    { id: 17, name: 'Udaipur', district_id: 7 },
    { id: 18, name: 'Amarpur', district_id: 7 },
    { id: 19, name: 'Karook', district_id: 7 },
    { id: 20, name: 'Bishalgarh', district_id: 8 },
    { id: 21, name: 'Sonamura', district_id: 8 },
    { id: 22, name: 'Jampuijala', district_id: 8 },
  ];

  const constituencies = [
    { id: 1, name: '6-Agartala', subdivision_id: 1 },
    { id: 2, name: '7-Ramnagar', subdivision_id: 1 },
    { id: 3, name: '8-Town Bordowali', subdivision_id: 1 },
    { id: 4, name: '9-Banamalipur', subdivision_id: 1 },
    { id: 5, name: '10-Majlishpur', subdivision_id: 1 },
    { id: 6, name: '2-Mohanpur', subdivision_id: 2 },
    { id: 7, name: '3-Bamutia (SC)', subdivision_id: 2 },
    { id: 8, name: '34-Rajnagar (SC)', subdivision_id: 4 },
    { id: 9, name: '35-Belonia', subdivision_id: 4 },
    { id: 10, name: '39-Sabroom', subdivision_id: 5 },
    { id: 11, name: '36-Santirbazar (ST)', subdivision_id: 6 },
    { id: 12, name: '55-Dharmanagar', subdivision_id: 7 },
    { id: 13, name: '47-Ambassa (ST)', subdivision_id: 10 },
    { id: 14, name: '52-Kailashahar', subdivision_id: 13 },
    { id: 15, name: '25-Khowai', subdivision_id: 15 },
    { id: 16, name: '31-Radhakishorepur', subdivision_id: 17 },
    { id: 17, name: '32-Matarbari', subdivision_id: 17 },
    { id: 18, name: '16-Bishalgarh', subdivision_id: 20 },
    { id: 19, name: '22-Sonamura', subdivision_id: 21 },
  ];

  const departments = [
    { id: 1, name: 'Education Department' },
    { id: 2, name: 'Health & Family Welfare' },
    { id: 3, name: 'Revenue Department' },
    { id: 4, name: 'Home Department' },
    { id: 5, name: 'Power Department' },
  ];

  const organisations = [
    { id: 1, name: 'Tripura Board of Secondary Education (TBSE)', department_id: 1 },
    { id: 2, name: 'Directorate of Health Services (DHS)', department_id: 2 },
    { id: 3, name: 'District Administration', department_id: 3 },
    { id: 4, name: 'Tripura Police Department', department_id: 4 },
    { id: 5, name: 'Tripura State Electricity Corporation Ltd (TSECL)', department_id: 5 },
  ];

  const offices = [
    { id: 1, name: 'DM Office Agartala', organisation_id: 3, district_id: 1 },
    { id: 2, name: 'DM Office Udaipur', organisation_id: 3, district_id: 7 },
    { id: 3, name: 'TBSE Head Office Agartala', organisation_id: 1, district_id: 1 },
    { id: 4, name: 'Bishalgarh Police Station', organisation_id: 4, district_id: 8 },
    { id: 5, name: 'TSECL Udaipur Sub-Division', organisation_id: 5, district_id: 7 },
    { id: 6, name: 'Sabroom Subdivision Office', organisation_id: 3, district_id: 2 },
    { id: 7, name: 'Dharmanagar Sub-Division Office', organisation_id: 3, district_id: 3 },
    { id: 8, name: 'Ambassa District Hospital', organisation_id: 2, district_id: 4 },
    { id: 9, name: 'Kailashahar Subdivision Office', organisation_id: 3, district_id: 5 },
    { id: 10, name: 'Khowai Power Station', organisation_id: 5, district_id: 6 },
    { id: 11, name: 'TBSE Dharmanagar Education Office', organisation_id: 1, district_id: 3 },
    { id: 12, name: 'TBSE Ambassa Education Office', organisation_id: 1, district_id: 4 },
    { id: 13, name: 'TBSE Kailashahar Education Office', organisation_id: 1, district_id: 5 },
    { id: 14, name: 'TBSE Khowai Education Office', organisation_id: 1, district_id: 6 },
    { id: 15, name: 'TBSE Bishalgarh Education Office', organisation_id: 1, district_id: 8 },
    { id: 16, name: 'Agartala District Hospital', organisation_id: 2, district_id: 1 },
  ];

  const roles = [
    { id: 1, name: 'District Election Officer (DEO)', description: 'Coordinates and supervises all work in connection with the preparation and revision of electoral rolls and conduct of elections in the district.' },
    { id: 2, name: 'Electoral Registration Officer (ERO)', description: 'Responsible for the preparation and revision of electoral rolls for the assembly constituencies.' },
    { id: 3, name: 'Returning Officer (RO)', description: 'Conducts the election in the constituency and is responsible for receiving nominations, scrutinizing papers, and declaring results.' },
    { id: 4, name: 'Assistant Electoral Registration Officer (AERO)', description: 'Assists the Electoral Registration Officer in the performance of their duties and registration of electors.' },
    { id: 5, name: 'Assistant Returning Officer (ARO)', description: 'Assists the Returning Officer in the performance of their functions regarding the conduct of elections.' },
  ];

  const elections = [
    { id: 1, name: 'Tripura Legislative Assembly Election 2028', date: '2028-02-18', start_date: '2028-01-15', end_date: '2028-02-25', description: 'Assembly Elections for 60 constituencies of Tripura', type: 'General Assembly', state: 'Tripura', year: 2028 },
    { id: 2, name: 'Lok Sabha General Election 2026', date: '2026-04-20', start_date: '2026-03-01', end_date: '2026-05-15', description: 'Parliamentary Elections for West & East Tripura constituencies', type: 'Parliamentary', state: 'Tripura', year: 2026 },
  ];

  const employees = [
    // District 1 - West Tripura
    { id: 1, name: 'Biplab Debbarma', code: 'EMP101', designation: 'Assistant Teacher', department_id: 1, organisation_id: 1, office_id: 3, district_id: 1, phone_number: '9862012345' },
    { id: 3, name: 'Mousumi Chakma', code: 'EMP103', designation: 'Staff Nurse', department_id: 2, organisation_id: 2, office_id: 16, district_id: 1, phone_number: '8794012345' },
    { id: 7, name: 'Rina Tripura', code: 'EMP107', designation: 'Upper Division Clerk', department_id: 1, organisation_id: 1, office_id: 3, district_id: 1, phone_number: '7005012345' },
    { id: 8, name: 'Suman Bhattacharjee', code: 'EMP108', designation: 'Assistant Teacher', department_id: 1, organisation_id: 1, office_id: 3, district_id: 1, phone_number: '9485012345' },
    { id: 9, name: 'Anita Deb', code: 'EMP109', designation: 'LDC Office Assistant', department_id: 3, organisation_id: 3, office_id: 1, district_id: 1, phone_number: '9862567890' },
    { id: 10, name: 'Sukumar Bhowmik', code: 'EMP110', designation: 'Revenue Inspector', department_id: 3, organisation_id: 3, office_id: 1, district_id: 1, phone_number: '9436456789' },
    { id: 12, name: 'Swapna Das', code: 'EMP112', designation: 'Senior Staff Nurse', department_id: 2, organisation_id: 2, office_id: 16, district_id: 1, phone_number: '9612987654' },
    { id: 15, name: 'Dipali Lodh', code: 'EMP115', designation: 'Upper Division Clerk', department_id: 1, organisation_id: 1, office_id: 3, district_id: 1, phone_number: '9862453621' },
    
    // District 2 - South Tripura
    { id: 6, name: 'Rajesh Das', code: 'EMP106', designation: 'Lower Division Clerk', department_id: 3, organisation_id: 3, office_id: 6, district_id: 2, phone_number: '9436012345' },
    
    // District 3 - North Tripura
    { id: 16, name: 'Sandhya Debbarma', code: 'EMP116', designation: 'Assistant Teacher', department_id: 1, organisation_id: 1, office_id: 11, district_id: 3, phone_number: '9862321456' },
    { id: 17, name: 'Kamal Roy', code: 'EMP117', designation: 'Lower Division Clerk', department_id: 1, organisation_id: 1, office_id: 11, district_id: 3, phone_number: '9436321456' },
    
    // District 4 - Dhalai
    { id: 18, name: 'Pradip Sen', code: 'EMP118', designation: 'Assistant Teacher', department_id: 1, organisation_id: 1, office_id: 12, district_id: 4, phone_number: '8794321456' },
    { id: 19, name: 'Manoj Das', code: 'EMP119', designation: 'Graduate Teacher', department_id: 1, organisation_id: 1, office_id: 12, district_id: 4, phone_number: '9612321456' },
    
    // District 5 - Unakoti
    { id: 20, name: 'Rupa Jamatia', code: 'EMP120', designation: 'Upper Division Clerk', department_id: 1, organisation_id: 1, office_id: 13, district_id: 5, phone_number: '9863321456' },
    { id: 21, name: 'Bikram Tripura', code: 'EMP121', designation: 'Assistant Teacher', department_id: 1, organisation_id: 1, office_id: 13, district_id: 5, phone_number: '9436654321' },
    
    // District 6 - Khowai
    { id: 22, name: 'Gouri Chakma', code: 'EMP122', designation: 'Graduate Teacher', department_id: 1, organisation_id: 1, office_id: 14, district_id: 6, phone_number: '7005321456' },
    { id: 23, name: 'Subodh Reang', code: 'EMP123', designation: 'Lower Division Clerk', department_id: 1, organisation_id: 1, office_id: 14, district_id: 6, phone_number: '9485321456' },
    
    // District 7 - Gomati
    { id: 2, name: 'Joydeb Reang', code: 'EMP102', designation: 'Revenue Inspector', department_id: 3, organisation_id: 3, office_id: 2, district_id: 7, phone_number: '9436123456' },
    { id: 5, name: 'Sandip Jamatia', code: 'EMP105', designation: 'Junior Engineer', department_id: 5, organisation_id: 5, office_id: 5, district_id: 7, phone_number: '9863012345' },
    { id: 11, name: 'Manik Reang', code: 'EMP111', designation: 'Junior Engineer', department_id: 5, organisation_id: 5, office_id: 5, district_id: 7, phone_number: '8794123456' },
    { id: 14, name: 'Rakesh Sen', code: 'EMP114', designation: 'LDC Office Assistant', department_id: 3, organisation_id: 3, office_id: 2, district_id: 7, phone_number: '9485987654' },
    
    // District 8 - Sepahijala
    { id: 4, name: 'Prasenjit Roy', code: 'EMP104', designation: 'Sub-Inspector', department_id: 4, organisation_id: 4, office_id: 4, district_id: 8, phone_number: '9612012345' },
    { id: 13, name: 'Uttam Chakma', code: 'EMP113', designation: 'Sub-Inspector', department_id: 4, organisation_id: 4, office_id: 4, district_id: 8, phone_number: '7005654321' },
    { id: 24, name: 'Rita Bhattacharjee', code: 'EMP124', designation: 'Assistant Teacher', department_id: 1, organisation_id: 1, office_id: 15, district_id: 8, phone_number: '9862789123' },
    { id: 25, name: 'Samir Bhowmik', code: 'EMP125', designation: 'Office Superintendent', department_id: 1, organisation_id: 1, office_id: 15, district_id: 8, phone_number: '9436789123' },
  ];

  const role_assignments = [
    { id: 1, employee_id: 1, election_id: 2, role_id: 1, district_id: 1, subdivision_id: 1, constituency_id: 1, status: 'APPROVED', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    { id: 2, employee_id: 2, election_id: 2, role_id: 2, district_id: 7, subdivision_id: 17, constituency_id: 16, status: 'PENDING', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  ];

  const audit_logs = [
    { id: 1, action: 'SYSTEM_SEEDED', details: 'Database reset and seeded with state of Tripura records.', ip_address: '127.0.0.1', created_at: new Date().toISOString() },
  ];

  // 2. SEED MOCK FILES
  writeMock('districts.json', districts);
  writeMock('subdivisions.json', subdivisions);
  writeMock('constituencies.json', constituencies);
  writeMock('departments.json', departments);
  writeMock('organisations.json', organisations);
  writeMock('offices.json', offices);
  writeMock('roles.json', roles);
  writeMock('elections.json', elections);
  writeMock('employees.json', employees);
  writeMock('role_assignments.json', role_assignments);
  writeMock('audit_logs.json', audit_logs);

  // 3. SEED POSTGRESQL
  try {
    console.log('Connecting to PostgreSQL to overwrite database tables...');
    
    // Add missing columns to PostgreSQL tables if not present
    console.log('Adding state column to districts...');
    await pool.query('ALTER TABLE districts ADD COLUMN IF NOT EXISTS state VARCHAR(100) DEFAULT \'Tripura\'');

    console.log('Adding details columns to elections...');
    await pool.query('ALTER TABLE elections ADD COLUMN IF NOT EXISTS start_date DATE');
    await pool.query('ALTER TABLE elections ADD COLUMN IF NOT EXISTS end_date DATE');
    await pool.query('ALTER TABLE elections ADD COLUMN IF NOT EXISTS type VARCHAR(100)');
    await pool.query('ALTER TABLE elections ADD COLUMN IF NOT EXISTS state VARCHAR(100)');
    await pool.query('ALTER TABLE elections ADD COLUMN IF NOT EXISTS year INTEGER');

    // Clear all tables
    await pool.query('TRUNCATE TABLE role_assignments, employees, offices, organisations, departments, constituencies, subdivisions, districts, elections, roles, audit_logs CASCADE;');
    console.log('Truncated all tables successfully.');

    // Insert Districts
    for (const d of districts) {
      await pool.query('INSERT INTO districts (id, name, state) VALUES ($1, $2, $3)', [d.id, d.name, d.state]);
    }
    console.log('Seeded districts.');

    // Insert Subdivisions
    for (const s of subdivisions) {
      await pool.query('INSERT INTO subdivisions (id, name, district_id) VALUES ($1, $2, $3)', [s.id, s.name, s.district_id]);
    }
    console.log('Seeded subdivisions.');

    // Insert Constituencies
    for (const c of constituencies) {
      await pool.query('INSERT INTO constituencies (id, name, subdivision_id) VALUES ($1, $2, $3)', [c.id, c.name, c.subdivision_id]);
    }
    console.log('Seeded constituencies.');

    // Insert Departments
    for (const d of departments) {
      await pool.query('INSERT INTO departments (id, name) VALUES ($1, $2)', [d.id, d.name]);
    }
    console.log('Seeded departments.');

    // Insert Organisations
    for (const o of organisations) {
      await pool.query('INSERT INTO organisations (id, name, department_id) VALUES ($1, $2, $3)', [o.id, o.name, o.department_id]);
    }
    console.log('Seeded organisations.');

    // Insert Offices
    for (const o of offices) {
      await pool.query('INSERT INTO offices (id, name, organisation_id, district_id) VALUES ($1, $2, $3, $4)', [o.id, o.name, o.organisation_id, o.district_id]);
    }
    console.log('Seeded offices.');

    // Insert Roles
    for (const r of roles) {
      await pool.query('INSERT INTO roles (id, name, description) VALUES ($1, $2, $3)', [r.id, r.name, r.description]);
    }
    console.log('Seeded roles.');

    // Insert Elections
    for (const e of elections) {
      await pool.query('INSERT INTO elections (id, name, date, start_date, end_date, description, type, state, year) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)', [
        e.id, e.name, e.date, e.start_date, e.end_date, e.description, e.type, e.state, e.year
      ]);
    }
    console.log('Seeded elections.');

    // Insert Employees
    for (const emp of employees) {
      await pool.query('INSERT INTO employees (id, name, code, designation, department_id, organisation_id, office_id, district_id, phone_number) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)', [
        emp.id, emp.name, emp.code, emp.designation, emp.department_id, emp.organisation_id, emp.office_id, emp.district_id, emp.phone_number
      ]);
    }
    console.log('Seeded employees.');

    // Insert Role Assignments
    for (const ra of role_assignments) {
      await pool.query('INSERT INTO role_assignments (id, employee_id, election_id, role_id, district_id, subdivision_id, constituency_id, status, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())', [
        ra.id, ra.employee_id, ra.election_id, ra.role_id, ra.district_id, ra.subdivision_id, ra.constituency_id, ra.status
      ]);
    }
    console.log('Seeded role assignments.');

    // Insert Audit Logs
    for (const al of audit_logs) {
      await pool.query('INSERT INTO audit_logs (id, action, details, ip_address, created_at) VALUES ($1, $2, $3, $4, NOW())', [
        al.id, al.action, al.details, al.ip_address
      ]);
    }
    console.log('Seeded audit logs.');

    // Adjust PostgreSQL sequences so auto-increment works for new additions
    const tables = ['districts', 'subdivisions', 'constituencies', 'departments', 'organisations', 'offices', 'roles', 'elections', 'employees', 'role_assignments', 'audit_logs'];
    for (const t of tables) {
      await pool.query(`SELECT setval(pg_get_serial_sequence('${t}', 'id'), COALESCE(MAX(id), 1)) FROM ${t}`);
    }
    console.log('Adjusted PostgreSQL identity sequences.');

  } catch (err) {
    console.error('PostgreSQL seeding error:', err);
  } finally {
    await pool.end();
  }

  console.log('TRIPURA seeding complete!');
}

seed();
