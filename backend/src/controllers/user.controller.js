import { userService } from '../services/user.service.js';

export const userController = {
  async list(req, res, next) {
    try {
      const users = await userService.list(req.user.organization_id);
      res.json({ success: true, data: users });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const created = await userService.create(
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
      const updated = await userService.update(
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
      await userService.remove(
        Number(req.params.id),
        req.user.organization_id,
        req.user.id,
        req.ip
      );
      res.json({ success: true, message: 'Usuário removido com sucesso.' });
    } catch (err) {
      next(err);
    }
  },
};
