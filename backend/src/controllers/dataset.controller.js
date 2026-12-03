import { datasetService } from '../services/dataset.service.js';

export const datasetController = {
  async list(req, res, next) {
    try {
      const items = await datasetService.list(req.user.organization_id);
      res.json({ success: true, data: items });
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const item = await datasetService.getById(Number(req.params.id), req.user.organization_id);
      res.json({ success: true, data: item });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const created = await datasetService.create(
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
      const updated = await datasetService.update(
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
      await datasetService.remove(
        Number(req.params.id),
        req.user.organization_id,
        req.user.id,
        req.ip
      );
      res.json({ success: true, message: 'Dataset removido com sucesso.' });
    } catch (err) {
      next(err);
    }
  },
};
