const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'erms',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '2004',
});

async function run() {
  try {
    const filters = { officeId: '3', departmentId: '1', districtId: '1' };
    const { officeId, departmentId, districtId } = filters;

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
    if (districtId) {
      queryText += ` AND e.district_id = $${paramIndex}`;
      queryParams.push(parseInt(districtId, 10));
      paramIndex++;
    }

    console.log("SQL Query:", queryText);
    console.log("SQL Params:", queryParams);

    const res = await pool.query(queryText, queryParams);
    console.log("Result rows length:", res.rows.length);
    console.log("Result rows:", res.rows);
  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}

run();
