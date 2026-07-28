const constituencyService = require('../services/constituency.service');

class ConstituencyController {
  async getConstituenciesBySubdivision(req, res, next) {
    try {
      const { subdivisionId } = req.params;
      if (!subdivisionId) {
        return res.status(400).json({ success: false, message: 'Subdivision ID is required.' });
      }
      const constituencies = await constituencyService.getConstituenciesBySubdivision(subdivisionId);
      return res.status(200).json({ success: true, data: constituencies });
    } catch (error) {
      console.error('Error in getConstituenciesBySubdivision controller:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new ConstituencyController();
