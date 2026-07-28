const { Pool } = require('pg');
require('dotenv').config();

const useMockData = process.env.USE_MOCK_DATA === 'true';

let pool = null;

if (!useMockData) {
  console.log('Initializing PostgreSQL Pool connection...');
  pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    database: process.env.DB_NAME || 'gems_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
  });

  pool.on('error', (err) => {
    console.error('Unexpected error on idle PostgreSQL client', err);
  });
} else {
  console.log('PostgreSQL database pool skipped: USE_MOCK_DATA is active.');
}

module.exports = {
  query: async (text, params) => {
    if (useMockData) {
      throw new Error('Database query attempted while USE_MOCK_DATA is active.');
    }
    if (!pool) {
      throw new Error('PostgreSQL pool was not initialized.');
    }
    return pool.query(text, params);
  },
  pool
};
