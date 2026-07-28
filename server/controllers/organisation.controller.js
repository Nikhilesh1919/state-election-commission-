const organisationService = require('../services/organisation.service');

class OrganisationController {
  async getAllOrganisations(req, res, next) {
    try {
      const { departmentId } = req.query;
      const organisations = await organisationService.getAllOrganisations(departmentId);
      return res.status(200).json({ success: true, data: organisations });
    } catch (error) {
      console.error('Error in getAllOrganisations controller:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new OrganisationController();
