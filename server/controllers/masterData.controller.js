const masterDataService = require('../services/masterData.service');

class MasterDataController {
  async getAll(req, res) {
    try {
      const { entity } = req.params;
      const data = await masterDataService.getAll(entity);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      console.error(`Error in master getAll (${req.params.entity}):`, error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async create(req, res) {
    try {
      const { entity } = req.params;
      const ipAddress = req.ip || '127.0.0.1';
      const record = await masterDataService.create(entity, req.body, ipAddress);
      return res.status(201).json({ success: true, data: record });
    } catch (error) {
      console.error(`Error in master create (${req.params.entity}):`, error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async update(req, res) {
    try {
      const { entity, id } = req.params;
      const ipAddress = req.ip || '127.0.0.1';
      const record = await masterDataService.update(entity, id, req.body, ipAddress);
      return res.status(200).json({ success: true, data: record });
    } catch (error) {
      console.error(`Error in master update (${req.params.entity}/${req.params.id}):`, error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async delete(req, res) {
    try {
      const { entity, id } = req.params;
      const ipAddress = req.ip || '127.0.0.1';
      const record = await masterDataService.delete(entity, id, ipAddress);
      return res.status(200).json({ success: true, data: record });
    } catch (error) {
      console.error(`Error in master delete (${req.params.entity}/${req.params.id}):`, error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new MasterDataController();
