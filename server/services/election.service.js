const db = require('../config/db');
const { readMockFile, writeMockFile } = require('../utils/mockDb');
const auditLogService = require('./auditLog.service');

const useMockData = process.env.USE_MOCK_DATA === 'true';

class ElectionService {
  async getAllElections() {
    if (useMockData) {
      return readMockFile('elections.json');
    } else {
      const res = await db.query('SELECT * FROM elections ORDER BY id ASC');
      return res.rows;
    }
  }

  async createElection(data, ipAddress = '127.0.0.1') {
    const { name, date, start_date, end_date, description, type, state, year } = data;
    if (!name) {
      throw new Error('Election name is required.');
    }

    if (useMockData) {
      const elections = readMockFile('elections.json');
      const newElection = {
        id: elections.length > 0 ? Math.max(...elections.map(e => e.id)) + 1 : 1,
        name,
        date: date || new Date().toISOString().split('T')[0],
        start_date: start_date || null,
        end_date: end_date || null,
        description: description || null,
        type: type || 'General Assembly',
        state: state || 'All India',
        year: year ? parseInt(year, 10) : new Date().getFullYear(),
      };

      elections.push(newElection);
      writeMockFile('elections.json', elections);

      await auditLogService.createAuditLog(
        'ELECTION_CREATED',
        `Created election "${name}".`,
        ipAddress
      );

      return newElection;
    } else {
      const queryText = `
        INSERT INTO elections 
          (name, date, start_date, end_date, description, type, state, year)
        VALUES 
          ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `;
      const res = await db.query(queryText, [
        name,
        date || new Date().toISOString().split('T')[0],
        start_date || null,
        end_date || null,
        description || null,
        type || 'General Assembly',
        state || 'All India',
        year ? parseInt(year, 10) : new Date().getFullYear()
      ]);

      await auditLogService.createAuditLog(
        'ELECTION_CREATED',
        `Created election "${name}".`,
        ipAddress
      );

      return res.rows[0];
    }
  }

  async updateElection(id, data, ipAddress = '127.0.0.1') {
    const electionId = parseInt(id, 10);
    const { name, date, start_date, end_date, description, type, state, year } = data;

    if (useMockData) {
      const elections = readMockFile('elections.json');
      const idx = elections.findIndex(e => e.id === electionId);
      if (idx === -1) {
        throw new Error('Election not found');
      }

      const updatedElection = {
        ...elections[idx],
        name: name !== undefined ? name : elections[idx].name,
        date: date !== undefined ? date : elections[idx].date,
        start_date: start_date !== undefined ? start_date : elections[idx].start_date,
        end_date: end_date !== undefined ? end_date : elections[idx].end_date,
        description: description !== undefined ? description : elections[idx].description,
        type: type !== undefined ? type : elections[idx].type,
        state: state !== undefined ? state : elections[idx].state,
        year: year !== undefined ? (year ? parseInt(year, 10) : null) : elections[idx].year,
      };

      elections[idx] = updatedElection;
      writeMockFile('elections.json', elections);

      await auditLogService.createAuditLog(
        'ELECTION_UPDATED',
        `Updated election "${updatedElection.name}".`,
        ipAddress
      );

      return updatedElection;
    } else {
      const queryText = `
        UPDATE elections
        SET name = $1, date = $2, start_date = $3, end_date = $4, description = $5, type = $6, state = $7, year = $8
        WHERE id = $9
        RETURNING *
      `;
      const res = await db.query(queryText, [
        name,
        date,
        start_date || null,
        end_date || null,
        description || null,
        type,
        state,
        year ? parseInt(year, 10) : null,
        electionId
      ]);

      if (res.rows.length === 0) {
        throw new Error('Election not found');
      }

      await auditLogService.createAuditLog(
        'ELECTION_UPDATED',
        `Updated election "${name}".`,
        ipAddress
      );

      return res.rows[0];
    }
  }

  async deleteElection(id, ipAddress = '127.0.0.1') {
    const electionId = parseInt(id, 10);

    if (useMockData) {
      const elections = readMockFile('elections.json');
      const idx = elections.findIndex(e => e.id === electionId);
      if (idx === -1) {
        throw new Error('Election not found');
      }
      const deletedElection = elections[idx];

      elections.splice(idx, 1);
      writeMockFile('elections.json', elections);

      await auditLogService.createAuditLog(
        'ELECTION_DELETED',
        `Deleted election "${deletedElection.name}".`,
        ipAddress
      );

      return deletedElection;
    } else {
      const currentRes = await db.query('SELECT * FROM elections WHERE id = $1', [electionId]);
      if (currentRes.rows.length === 0) {
        throw new Error('Election not found');
      }
      const deletedElection = currentRes.rows[0];

      await db.query('DELETE FROM elections WHERE id = $1', [electionId]);

      await auditLogService.createAuditLog(
        'ELECTION_DELETED',
        `Deleted election "${deletedElection.name}".`,
        ipAddress
      );

      return deletedElection;
    }
  }
}

module.exports = new ElectionService();
