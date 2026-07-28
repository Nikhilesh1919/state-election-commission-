const districtService = require('../services/district.service');

class DistrictController {
  async getAllDistricts(req, res, next) {
    try {
      const districts = await districtService.getAllDistricts();
      return res.status(200).json({ success: true, data: districts });
    } catch (error) {
      console.error('Error in getAllDistricts controller:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new DistrictController();
