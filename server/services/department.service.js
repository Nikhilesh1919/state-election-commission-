const db = require('../config/db');
const { readMockFile } = require('../utils/mockDb');

const useMockData = process.env.USE_MOCK_DATA === 'true';

class DepartmentService {
  async getAllDepartments() {
    if (useMockData) {
      return readMockFile('departments.json');
    } else {
      const res = await db.query('SELECT * FROM departments ORDER BY name ASC');
      return res.rows;
    }
  }
}

module.exports = new DepartmentService();
