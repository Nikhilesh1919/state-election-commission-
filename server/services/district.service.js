const db = require('../config/db');
const { readMockFile } = require('../utils/mockDb');

const useMockData = process.env.USE_MOCK_DATA === 'true';

class DistrictService {
  async getAllDistricts() {
    if (useMockData) {
      return readMockFile('districts.json');
    } else {
      const res = await db.query('SELECT * FROM districts ORDER BY name ASC');
      return res.rows;
    }
  }
}

module.exports = new DistrictService();
