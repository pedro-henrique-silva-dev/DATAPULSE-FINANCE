import { reportRepository } from '../repositories/report.repository.js';
import { auditRepository } from '../repositories/audit.repository.js';
import { notFound } from '../utils/AppError.js';

export const reportService = {
  async list(organizationId) {
    return reportRepository.findAllByOrg(organizationId);
  },

  async create(organizationId, userId, data, ipAddress) {
    const created = await reportRepository.create({
      organizationId,
      title: data.title,
      description: data.description,
      filters: data.filters,
      createdBy: userId,
    });

    await auditRepository.create({
      organizationId,
      userId,
      action: 'REPORT_SAVED',
      entityType: 'report',
      entityId: created.id,
      details: { title: created.title },
      ipAddress,
    });

    return created;
  },

  async remove(id, organizationId, userId, ipAddress) {
    const removed = await reportRepository.remove(id, organizationId);
    if (!removed) throw notFound('Relatório não encontrado.');

    await auditRepository.create({
      organizationId,
      userId,
      action: 'REPORT_DELETED',
      entityType: 'report',
      entityId: removed.id,
      details: { title: removed.title },
      ipAddress,
    });

    return removed;
  },
};
