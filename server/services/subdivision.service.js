const db = require('../config/db');
const { readMockFile } = require('../utils/mockDb');

const useMockData = process.env.USE_MOCK_DATA === 'true';

class SubdivisionService {
  async getSubdivisionsByDistrict(districtId) {
    const distId = parseInt(districtId, 10);
    if (useMockData) {
      const allSubdivisions = readMockFile('subdivisions.json');
      return allSubdivisions.filter(sub => sub.district_id === distId);
    } else {
      const res = await db.query('SELECT * FROM subdivisions WHERE district_id = $1 ORDER BY name ASC', [distId]);
      return res.rows;
    }
  }
}

module.exports = new SubdivisionService();
