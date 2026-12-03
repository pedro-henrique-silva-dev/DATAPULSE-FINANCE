import { datasetRepository } from '../repositories/dataset.repository.js';
import { auditRepository } from '../repositories/audit.repository.js';
import { notFound } from '../utils/AppError.js';

export const datasetService = {
  async list(organizationId) {
    return datasetRepository.findAllByOrg(organizationId);
  },

  async getById(id, organizationId) {
    const dataset = await datasetRepository.findByIdAndOrg(id, organizationId);
    if (!dataset) throw notFound('Dataset não encontrado.');
    return dataset;
  },

  async create(organizationId, userId, data, ipAddress) {
    const created = await datasetRepository.create({
      organizationId,
      name: data.name,
      description: data.description,
      category: data.category,
      sourceType: data.sourceType,
      createdBy: userId,
    });

    await auditRepository.create({
      organizationId,
      userId,
      action: 'DATASET_CREATED',
      entityType: 'dataset',
      entityId: created.id,
      details: { name: created.name, category: created.category },
      ipAddress,
    });

    return created;
  },

  async update(id, organizationId, userId, data, ipAddress) {
    const updated = await datasetRepository.update(id, organizationId, data);
    if (!updated) throw notFound('Dataset não encontrado.');

    await auditRepository.create({
      organizationId,
      userId,
      action: 'DATASET_UPDATED',
      entityType: 'dataset',
      entityId: updated.id,
      details: { name: updated.name },
      ipAddress,
    });

    return updated;
  },

  async remove(id, organizationId, userId, ipAddress) {
    const removed = await datasetRepository.remove(id, organizationId);
    if (!removed) throw notFound('Dataset não encontrado.');

    await auditRepository.create({
      organizationId,
      userId,
      action: 'DATASET_DELETED',
      entityType: 'dataset',
      entityId: removed.id,
      details: { name: removed.name },
      ipAddress,
    });

    return removed;
  },
};
