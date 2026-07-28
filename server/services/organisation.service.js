const db = require('../config/db');
const { readMockFile } = require('../utils/mockDb');

const useMockData = process.env.USE_MOCK_DATA === 'true';

class OrganisationService {
  async getAllOrganisations(departmentId) {
    if (useMockData) {
      const allOrganisations = readMockFile('organisations.json');
      if (departmentId) {
        const deptId = parseInt(departmentId, 10);
        return allOrganisations.filter(org => org.department_id === deptId);
      }
      return allOrganisations;
    } else {
      if (departmentId) {
        const deptId = parseInt(departmentId, 10);
        const res = await db.query('SELECT * FROM organisations WHERE department_id = $1 ORDER BY name ASC', [deptId]);
        return res.rows;
      }
      const res = await db.query('SELECT * FROM organisations ORDER BY name ASC');
      return res.rows;
    }
  }
}

module.exports = new OrganisationService();
