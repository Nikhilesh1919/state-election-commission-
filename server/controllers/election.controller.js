const electionService = require('../services/election.service');

class ElectionController {
  async getAllElections(req, res, next) {
    try {
      const elections = await electionService.getAllElections();
      return res.status(200).json({ success: true, data: elections });
    } catch (error) {
      console.error('Error in getAllElections controller:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async createElection(req, res, next) {
    try {
      const ipAddress = req.ip || '127.0.0.1';
      const election = await electionService.createElection(req.body, ipAddress);
      return res.status(201).json({ success: true, data: election });
    } catch (error) {
      console.error('Error in createElection controller:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateElection(req, res, next) {
    try {
      const ipAddress = req.ip || '127.0.0.1';
      const { id } = req.params;
      const election = await electionService.updateElection(id, req.body, ipAddress);
      return res.status(200).json({ success: true, data: election });
    } catch (error) {
      console.error('Error in updateElection controller:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async deleteElection(req, res, next) {
    try {
      const ipAddress = req.ip || '127.0.0.1';
      const { id } = req.params;
      const election = await electionService.deleteElection(id, ipAddress);
      return res.status(200).json({ success: true, data: election });
    } catch (error) {
      console.error('Error in deleteElection controller:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new ElectionController();
