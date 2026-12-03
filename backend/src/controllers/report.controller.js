import { reportService } from '../services/report.service.js';

export const reportController = {
  async list(req, res, next) {
    try {
      const items = await reportService.list(req.user.organization_id);
      res.json({ success: true, data: items });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const created = await reportService.create(
        req.user.organization_id,
        req.user.id,
        req.body,
        req.ip
      );
      res.status(201).json({ success: true, data: created });
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      await reportService.remove(
        Number(req.params.id),
        req.user.organization_id,
        req.user.id,
        req.ip
      );
      res.json({ success: true, message: 'Relatório removido com sucesso.' });
    } catch (err) {
      next(err);
    }
  },
};
