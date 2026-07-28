const roleAssignmentService = require('../services/roleAssignment.service');

class RoleAssignmentController {
  async getAssignments(req, res, next) {
    try {
      const { status } = req.query;
      const assignments = await roleAssignmentService.getAssignments(status);
      return res.status(200).json({ success: true, data: assignments });
    } catch (error) {
      console.error('Error in getAssignments controller:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async createAssignment(req, res, next) {
    try {
      const assignments = await roleAssignmentService.createAssignment(req.body, req.ip);
      return res.status(201).json({ success: true, data: assignments });
    } catch (error) {
      console.error('Error in createAssignment controller:', error);
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async updateAssignment(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      if (!id || !status) {
        return res.status(400).json({ success: false, message: 'Assignment ID and Status are required.' });
      }
      const updated = await roleAssignmentService.updateAssignment(id, status, req.ip);
      return res.status(200).json({ success: true, data: updated });
    } catch (error) {
      console.error('Error in updateAssignment controller:', error);
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async deleteAssignment(req, res, next) {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ success: false, message: 'Assignment ID is required.' });
      }
      const deleted = await roleAssignmentService.deleteAssignment(id, req.ip);
      return res.status(200).json({ success: true, data: deleted });
    } catch (error) {
      console.error('Error in deleteAssignment controller:', error);
      return res.status(400).json({ success: false, message: error.message });
    }
  }
}

module.exports = new RoleAssignmentController();
