const employeeService = require('../services/employee.service');

class EmployeeController {
  async getAllEmployees(req, res, next) {
    try {
      const { 
        officeId, 
        departmentId, 
        organisationId,
        organizationId,
        districtId, 
        excludeElectionId,
        search, 
        sortBy, 
        sortOrder, 
        page, 
        limit 
      } = req.query;

      const result = await employeeService.getAllEmployees({
        officeId,
        departmentId,
        organisationId: organisationId || organizationId,
        districtId,
        excludeElectionId,
        search,
        sortBy,
        sortOrder,
        page,
        limit
      });

      return res.status(200).json({ success: true, ...result });
    } catch (error) {
      console.error('Error in getAllEmployees controller:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getEmployeeById(req, res, next) {
    try {
      const { id } = req.params;
      const employee = await employeeService.getEmployeeById(id);
      return res.status(200).json({ success: true, data: employee });
    } catch (error) {
      console.error('Error in getEmployeeById controller:', error);
      const status = error.message === 'Employee not found' ? 404 : 500;
      return res.status(status).json({ success: false, message: error.message });
    }
  }

  async createEmployee(req, res, next) {
    try {
      const employee = await employeeService.createEmployee(req.body, req.ip);
      return res.status(201).json({ success: true, data: employee });
    } catch (error) {
      console.error('Error in createEmployee controller:', error);
      const status = error.message.includes('already exists') || error.message.includes('required') ? 400 : 500;
      return res.status(status).json({ success: false, message: error.message });
    }
  }

  async updateEmployee(req, res, next) {
    try {
      const { id } = req.params;
      const employee = await employeeService.updateEmployee(id, req.body, req.ip);
      return res.status(200).json({ success: true, data: employee });
    } catch (error) {
      console.error('Error in updateEmployee controller:', error);
      let status = 500;
      if (error.message === 'Employee not found') status = 404;
      else if (error.message.includes('already exists')) status = 400;
      return res.status(status).json({ success: false, message: error.message });
    }
  }

  async deleteEmployee(req, res, next) {
    try {
      const { id } = req.params;
      const employee = await employeeService.deleteEmployee(id, req.ip);
      return res.status(200).json({ success: true, message: 'Employee successfully deleted.', data: employee });
    } catch (error) {
      console.error('Error in deleteEmployee controller:', error);
      const status = error.message === 'Employee not found' ? 404 : 500;
      return res.status(status).json({ success: false, message: error.message });
    }
  }
}

module.exports = new EmployeeController();
