import { recordService } from '../services/record.service.js';

export const recordController = {
  async list(req, res, next) {
    try {
      const result = await recordService.list(req.user.organization_id, req.query);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const item = await recordService.getById(Number(req.params.id), req.user.organization_id);
      res.json({ success: true, data: item });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const created = await recordService.create(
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

  async update(req, res, next) {
    try {
      const updated = await recordService.update(
        Number(req.params.id),
        req.user.organization_id,
        req.user.id,
        req.body,
        req.ip
      );
      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      await recordService.remove(
        Number(req.params.id),
        req.user.organization_id,
        req.user.id,
        req.ip
      );
      res.json({ success: true, message: 'Registro removido com sucesso.' });
    } catch (err) {
      next(err);
    }
  },

  async exportCsv(req, res, next) {
    try {
      const csv = await recordService.exportCsv(
        req.user.organization_id,
        req.user.id,
        req.query,
        req.ip
      );
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="data-plus-records.csv"');
      res.status(200).send(`\uFEFF${csv}`);
    } catch (err) {
      next(err);
    }
  },
};
