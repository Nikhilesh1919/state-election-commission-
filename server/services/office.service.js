const db = require('../config/db');
const { readMockFile } = require('../utils/mockDb');

const useMockData = process.env.USE_MOCK_DATA === 'true';

class OfficeService {
  async getAllOffices(organisationId, districtId) {
    if (useMockData) {
      let offices = readMockFile('offices.json');
      if (organisationId) {
        const orgId = parseInt(organisationId, 10);
        offices = offices.filter(o => o.organisation_id === orgId);
      }
      if (districtId) {
        const distId = parseInt(districtId, 10);
        offices = offices.filter(o => o.district_id === distId);
      }
      return offices.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      let queryText = 'SELECT o.* FROM offices o WHERE 1=1';
      const params = [];
      let index = 1;
      if (organisationId) {
        queryText += ` AND o.organisation_id = $${index}`;
        params.push(parseInt(organisationId, 10));
        index++;
      }
      if (districtId) {
        queryText += ` AND o.district_id = $${index}`;
        params.push(parseInt(districtId, 10));
        index++;
      }
      queryText += ' ORDER BY name ASC';
      const res = await db.query(queryText, params);
      return res.rows;
    }
  }
}

module.exports = new OfficeService();
