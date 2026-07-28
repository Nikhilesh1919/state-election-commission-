const departmentService = require('../services/department.service');

class DepartmentController {
  async getAllDepartments(req, res, next) {
    try {
      const departments = await departmentService.getAllDepartments();
      return res.status(200).json({ success: true, data: departments });
    } catch (error) {
      console.error('Error in getAllDepartments controller:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new DepartmentController();
