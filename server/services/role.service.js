const db = require('../config/db');
const { readMockFile } = require('../utils/mockDb');

const useMockData = process.env.USE_MOCK_DATA === 'true';

class RoleService {
  async getAllRoles() {
    if (useMockData) {
      return readMockFile('roles.json');
    } else {
      const res = await db.query('SELECT * FROM roles ORDER BY id ASC');
      return res.rows;
    }
  }
}

module.exports = new RoleService();
