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
    const res = await pool.query('SELECT e.*, d.name as dept_name, o.name as office_name FROM employees e LEFT JOIN departments d ON e.department_id = d.id LEFT JOIN offices o ON e.office_id = o.id');
    console.log(`Total employees in database: ${res.rows.length}`);
    console.log(JSON.stringify(res.rows.slice(0, 5), null, 2));
  } catch(e) {
    console.error(e);
  } finally {
    await pool.end();
  }
}

run();
