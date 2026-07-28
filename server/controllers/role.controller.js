const roleService = require('../services/role.service');

class RoleController {
  async getAllRoles(req, res, next) {
    try {
      const roles = await roleService.getAllRoles();
      return res.status(200).json({ success: true, data: roles });
    } catch (error) {
      console.error('Error in getAllRoles controller:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new RoleController();
