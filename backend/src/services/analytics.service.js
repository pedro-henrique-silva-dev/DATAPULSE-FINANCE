import { analyticsRepository } from '../repositories/analytics.repository.js';
import { auditRepository } from '../repositories/audit.repository.js';

export const analyticsService = {
  async getDashboardSummary(organizationId) {
    return analyticsRepository.getSummary(organizationId);
  },

  async getAuditLogs(organizationId, queryParams) {
    const limit = Math.min(Number(queryParams.limit) || 50, 100);
    const offset = Math.max(Number(queryParams.offset) || 0, 0);
    return auditRepository.findByOrganization(organizationId, { limit, offset });
  },
};
