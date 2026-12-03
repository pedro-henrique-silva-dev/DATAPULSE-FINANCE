import { recordRepository } from '../repositories/record.repository.js';
import { datasetRepository } from '../repositories/dataset.repository.js';
import { auditRepository } from '../repositories/audit.repository.js';
import { toCsv } from '../utils/csv.js';
import { badRequest, notFound } from '../utils/AppError.js';

export const recordService = {
  async list(organizationId, filters) {
    return recordRepository.findAll(organizationId, filters);
  },

  async getById(id, organizationId) {
    const record = await recordRepository.findByIdAndOrg(id, organizationId);
    if (!record) throw notFound('Registro não encontrado.');
    return record;
  },

  async create(organizationId, userId, data, ipAddress) {
    const dataset = await datasetRepository.findByIdAndOrg(data.datasetId, organizationId);
    if (!dataset) {
      throw badRequest('Dataset informado não pertence à sua organização.');
    }

    const created = await recordRepository.create({
      organizationId,
      ...data,
      createdBy: userId,
    });

    await auditRepository.create({
      organizationId,
      userId,
      action: 'RECORD_CREATED',
      entityType: 'record',
      entityId: created.id,
      details: { title: created.title, amount: created.amount },
      ipAddress,
    });

    return created;
  },

  async update(id, organizationId, userId, data, ipAddress) {
    if (data.datasetId) {
      const dataset = await datasetRepository.findByIdAndOrg(data.datasetId, organizationId);
      if (!dataset) {
        throw badRequest('Dataset informado não pertence à sua organização.');
      }
    }

    const updated = await recordRepository.update(id, organizationId, data);
    if (!updated) throw notFound('Registro não encontrado.');

    await auditRepository.create({
      organizationId,
      userId,
      action: 'RECORD_UPDATED',
      entityType: 'record',
      entityId: updated.id,
      details: { title: updated.title, status: updated.status },
      ipAddress,
    });

    return updated;
  },

  async remove(id, organizationId, userId, ipAddress) {
    const removed = await recordRepository.remove(id, organizationId);
    if (!removed) throw notFound('Registro não encontrado.');

    await auditRepository.create({
      organizationId,
      userId,
      action: 'RECORD_DELETED',
      entityType: 'record',
      entityId: removed.id,
      details: { title: removed.title },
      ipAddress,
    });

    return removed;
  },

  async exportCsv(organizationId, userId, filters, ipAddress) {
    const rows = await recordRepository.findAllForExport(organizationId, filters);
    const csv = toCsv(rows, [
      { key: 'id', label: 'ID' },
      { key: 'title', label: 'Titulo' },
      { key: 'dataset_name', label: 'Dataset' },
      { key: 'category', label: 'Categoria' },
      { key: 'status', label: 'Status' },
      { key: 'amount', label: 'Valor' },
      { key: 'quantity', label: 'Quantidade' },
      { key: 'region', label: 'Regiao' },
      { key: 'recorded_at', label: 'Data' },
    ]);

    await auditRepository.create({
      organizationId,
      userId,
      action: 'RECORDS_EXPORTED',
      entityType: 'record',
      details: { count: rows.length, filters },
      ipAddress,
    });

    return csv;
  },
};
