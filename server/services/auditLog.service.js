const db = require('../config/db');
const { readMockFile, writeMockFile } = require('../utils/mockDb');

const useMockData = process.env.USE_MOCK_DATA === 'true';

class AuditLogService {
  async getAuditLogs() {
    if (useMockData) {
      const logs = readMockFile('audit_logs.json');
      // Sort by descending order (newest first)
      return [...logs].reverse();
    } else {
      const res = await db.query('SELECT * FROM audit_logs ORDER BY created_at DESC');
      return res.rows;
    }
  }

  async createAuditLog(action, details, ipAddress = '127.0.0.1') {
    if (useMockData) {
      const logs = readMockFile('audit_logs.json');
      const newLog = {
        id: logs.length > 0 ? Math.max(...logs.map(l => l.id)) + 1 : 1,
        action,
        details,
        ip_address: ipAddress,
        created_at: new Date().toISOString()
      };
      logs.push(newLog);
      writeMockFile('audit_logs.json', logs);
      return newLog;
    } else {
      const res = await db.query(
        'INSERT INTO audit_logs (action, details, ip_address) VALUES ($1, $2, $3) RETURNING *',
        [action, details, ipAddress]
      );
      return res.rows[0];
    }
  }
}

module.exports = new AuditLogService();
