const subdivisionService = require('../services/subdivision.service');

class SubdivisionController {
  async getSubdivisionsByDistrict(req, res, next) {
    try {
      const { districtId } = req.params;
      if (!districtId) {
        return res.status(400).json({ success: false, message: 'District ID is required.' });
      }
      const subdivisions = await subdivisionService.getSubdivisionsByDistrict(districtId);
      return res.status(200).json({ success: true, data: subdivisions });
    } catch (error) {
      console.error('Error in getSubdivisionsByDistrict controller:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new SubdivisionController();
