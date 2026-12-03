import { watchlistService } from '../services/watchlistService.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

export const watchlistController = {
  list: asyncHandler(async (req, res) => {
    const lists = await watchlistService.list(req.user.id);
    res.json({ success: true, data: lists });
  }),

  create: asyncHandler(async (req, res) => {
    const list = await watchlistService.create(req.user.id, req.body || {});
    res.status(201).json({ success: true, data: list });
  }),

  addAsset: asyncHandler(async (req, res) => {
    const assets = await watchlistService.addAsset(
      req.user.id,
      Number(req.params.id),
      req.body?.symbol
    );
    res.json({ success: true, data: assets });
  }),

  removeAsset: asyncHandler(async (req, res) => {
    const assets = await watchlistService.removeAsset(
      req.user.id,
      Number(req.params.id),
      req.params.symbol
    );
    res.json({ success: true, data: assets });
  }),
};
