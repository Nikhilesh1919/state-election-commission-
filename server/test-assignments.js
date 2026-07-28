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
    const res = await pool.query('SELECT ra.*, emp.name as employee_name, r.name as role_name FROM role_assignments ra JOIN employees emp ON ra.employee_id = emp.id JOIN roles r ON ra.role_id = r.id');
    console.log(`Total role assignments: ${res.rows.length}`);
    console.log(JSON.stringify(res.rows, null, 2));
  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}

run();
