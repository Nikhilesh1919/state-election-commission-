const officeService = require('../services/office.service');

class OfficeController {
  async getAllOffices(req, res, next) {
    try {
      const { organisationId, districtId } = req.query;
      const offices = await officeService.getAllOffices(organisationId, districtId);
      return res.status(200).json({ success: true, data: offices });
    } catch (error) {
      console.error('Error in getAllOffices controller:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new OfficeController();
