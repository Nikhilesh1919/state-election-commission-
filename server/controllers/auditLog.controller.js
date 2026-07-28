const auditLogService = require('../services/auditLog.service');

class AuditLogController {
  async getAuditLogs(req, res, next) {
    try {
      const logs = await auditLogService.getAuditLogs();
      return res.status(200).json({ success: true, data: logs });
    } catch (error) {
      console.error('Error in getAuditLogs controller:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new AuditLogController();
