const db = require('../config/db');
const { readMockFile, writeMockFile } = require('../utils/mockDb');
const auditLogService = require('./auditLog.service');

const useMockData = process.env.USE_MOCK_DATA === 'true';

const ENTITY_CONFIGS = {
  roles: { table: 'roles', file: 'roles.json', allowedFields: ['name', 'description'] },
  districts: { table: 'districts', file: 'districts.json', allowedFields: ['name', 'state'] },
  subdivisions: { table: 'subdivisions', file: 'subdivisions.json', allowedFields: ['name', 'district_id'] },
  constituencies: { table: 'constituencies', file: 'constituencies.json', allowedFields: ['name', 'subdivision_id'] },
  departments: { table: 'departments', file: 'departments.json', allowedFields: ['name'] },
  organisations: { table: 'organisations', file: 'organisations.json', allowedFields: ['name', 'department_id'] },
  offices: { table: 'offices', file: 'offices.json', allowedFields: ['name', 'organisation_id', 'district_id'] },
};

class MasterDataService {
  getConfig(entity) {
    const config = ENTITY_CONFIGS[entity.toLowerCase()];
    if (!config) throw new Error(`Unknown entity: ${entity}`);
    return config;
  }

  async getAll(entity) {
    const config = this.getConfig(entity);
    if (useMockData) {
      return readMockFile(config.file);
    } else {
      const res = await db.query(`SELECT * FROM ${config.table} ORDER BY name ASC, id ASC`);
      return res.rows;
    }
  }

  async create(entity, data, ipAddress = '127.0.0.1') {
    const config = this.getConfig(entity);
    const fieldsToInsert = {};
    config.allowedFields.forEach(f => {
      if (data[f] !== undefined) {
        fieldsToInsert[f] = data[f];
      }
    });

    if (!fieldsToInsert.name) {
      throw new Error('Name field is required.');
    }

    if (useMockData) {
      const list = readMockFile(config.file);
      const newId = list.length > 0 ? Math.max(...list.map(x => x.id)) + 1 : 1;
      
      const newRecord = {
        id: newId,
        ...fieldsToInsert
      };

      // Typecast ID references
      if (newRecord.district_id) newRecord.district_id = parseInt(newRecord.district_id, 10);
      if (newRecord.subdivision_id) newRecord.subdivision_id = parseInt(newRecord.subdivision_id, 10);
      if (newRecord.department_id) newRecord.department_id = parseInt(newRecord.department_id, 10);
      if (newRecord.organisation_id) newRecord.organisation_id = parseInt(newRecord.organisation_id, 10);

      list.push(newRecord);
      writeMockFile(config.file, list);

      await auditLogService.createAuditLog(
        'MASTER_CREATED',
        `Created new ${entity.slice(0, -1)}: "${fieldsToInsert.name}"`,
        ipAddress
      );

      return newRecord;
    } else {
      const columns = ['name', ...config.allowedFields.filter(f => f !== 'name' && fieldsToInsert[f] !== undefined)];
      const placeholders = columns.map((_, i) => `$${i + 1}`);
      const values = columns.map(col => {
        const val = fieldsToInsert[col];
        if (col.endsWith('_id') && val) return parseInt(val, 10);
        return val;
      });

      const queryText = `
        INSERT INTO ${config.table} (${columns.join(', ')})
        VALUES (${placeholders.join(', ')})
        RETURNING *
      `;
      const res = await db.query(queryText, values);

      await auditLogService.createAuditLog(
        'MASTER_CREATED',
        `Created new ${entity.slice(0, -1)}: "${fieldsToInsert.name}"`,
        ipAddress
      );

      return res.rows[0];
    }
  }

  async update(entity, id, data, ipAddress = '127.0.0.1') {
    const config = this.getConfig(entity);
    const recordId = parseInt(id, 10);
    const fieldsToUpdate = {};
    config.allowedFields.forEach(f => {
      if (data[f] !== undefined) {
        fieldsToUpdate[f] = data[f];
      }
    });

    if (useMockData) {
      const list = readMockFile(config.file);
      const idx = list.findIndex(x => x.id === recordId);
      if (idx === -1) throw new Error(`${entity.slice(0, -1)} not found`);

      const updatedRecord = {
        ...list[idx],
        ...fieldsToUpdate
      };

      if (updatedRecord.district_id) updatedRecord.district_id = parseInt(updatedRecord.district_id, 10);
      if (updatedRecord.subdivision_id) updatedRecord.subdivision_id = parseInt(updatedRecord.subdivision_id, 10);
      if (updatedRecord.department_id) updatedRecord.department_id = parseInt(updatedRecord.department_id, 10);
      if (updatedRecord.organisation_id) updatedRecord.organisation_id = parseInt(updatedRecord.organisation_id, 10);

      list[idx] = updatedRecord;
      writeMockFile(config.file, list);

      await auditLogService.createAuditLog(
        'MASTER_UPDATED',
        `Updated ${entity.slice(0, -1)} (ID: ${recordId}) to "${updatedRecord.name}"`,
        ipAddress
      );

      return updatedRecord;
    } else {
      const columns = Object.keys(fieldsToUpdate);
      if (columns.length === 0) throw new Error('No fields provided to update');

      const sets = columns.map((col, i) => `${col} = $${i + 1}`);
      const values = columns.map(col => {
        const val = fieldsToUpdate[col];
        if (col.endsWith('_id') && val) return parseInt(val, 10);
        return val;
      });
      values.push(recordId);

      const queryText = `
        UPDATE ${config.table}
        SET ${sets.join(', ')}
        WHERE id = $${values.length}
        RETURNING *
      `;
      const res = await db.query(queryText, values);

      if (res.rows.length === 0) throw new Error(`${entity.slice(0, -1)} not found`);

      await auditLogService.createAuditLog(
        'MASTER_UPDATED',
        `Updated ${entity.slice(0, -1)} (ID: ${recordId}) to "${res.rows[0].name}"`,
        ipAddress
      );

      return res.rows[0];
    }
  }

  async delete(entity, id, ipAddress = '127.0.0.1') {
    const config = this.getConfig(entity);
    const recordId = parseInt(id, 10);

    if (useMockData) {
      const list = readMockFile(config.file);
      const idx = list.findIndex(x => x.id === recordId);
      if (idx === -1) throw new Error(`${entity.slice(0, -1)} not found`);

      const deletedRecord = list[idx];
      list.splice(idx, 1);
      writeMockFile(config.file, list);

      await auditLogService.createAuditLog(
        'MASTER_DELETED',
        `Deleted ${entity.slice(0, -1)} "${deletedRecord.name}"`,
        ipAddress
      );

      return deletedRecord;
    } else {
      // Fetch details first for logging
      const currentRes = await db.query(`SELECT * FROM ${config.table} WHERE id = $1`, [recordId]);
      if (currentRes.rows.length === 0) throw new Error(`${entity.slice(0, -1)} not found`);
      const deletedRecord = currentRes.rows[0];

      await db.query(`DELETE FROM ${config.table} WHERE id = $1`, [recordId]);

      await auditLogService.createAuditLog(
        'MASTER_DELETED',
        `Deleted ${entity.slice(0, -1)} "${deletedRecord.name}"`,
        ipAddress
      );

      return deletedRecord;
    }
  }
}

module.exports = new MasterDataService();
