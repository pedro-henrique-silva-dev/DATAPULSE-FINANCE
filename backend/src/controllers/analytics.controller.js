import { analyticsService } from '../services/analytics.service.js';

export const analyticsController = {
  async getSummary(req, res, next) {
    try {
      const summary = await analyticsService.getDashboardSummary(req.user.organization_id);
      res.json({ success: true, data: summary });
    } catch (err) {
      next(err);
    }
  },

  async getAuditLogs(req, res, next) {
    try {
      const logs = await analyticsService.getAuditLogs(req.user.organization_id, req.query);
      res.json({ success: true, data: logs });
    } catch (err) {
      next(err);
    }
  },
};
