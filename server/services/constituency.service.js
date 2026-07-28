const db = require('../config/db');
const { readMockFile } = require('../utils/mockDb');

const useMockData = process.env.USE_MOCK_DATA === 'true';

class ConstituencyService {
  async getConstituenciesBySubdivision(subdivisionId) {
    const subdivId = parseInt(subdivisionId, 10);
    if (useMockData) {
      const allConstituencies = readMockFile('constituencies.json');
      return allConstituencies.filter(con => con.subdivision_id === subdivId);
    } else {
      const res = await db.query('SELECT * FROM constituencies WHERE subdivision_id = $1 ORDER BY name ASC', [subdivId]);
      return res.rows;
    }
  }
}

module.exports = new ConstituencyService();
