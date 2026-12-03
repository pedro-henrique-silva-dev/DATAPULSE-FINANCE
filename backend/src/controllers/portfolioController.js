import { portfolioService } from '../services/portfolioService.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

export const portfolioController = {
  create: asyncHandler(async (req, res) => {
    const portfolio = await portfolioService.createPortfolio(req.user.id, req.body);
    res.status(201).json({ success: true, data: portfolio });
  }),

  list: asyncHandler(async (req, res) => {
    const portfolios = await portfolioService.listPortfolios(req.user.id);
    res.json({ success: true, data: portfolios });
  }),

  get: asyncHandler(async (req, res) => {
    const portfolio = await portfolioService.getPortfolio(req.user.id, Number(req.params.id));
    res.json({ success: true, data: portfolio });
  }),

  addAsset: asyncHandler(async (req, res) => {
    const result = await portfolioService.addAssetToPortfolio(
      req.user.id,
      Number(req.params.id),
      req.body
    );
    res.json({ success: true, data: result });
  }),

  removeAsset: asyncHandler(async (req, res) => {
    await portfolioService.removeAssetFromPortfolio(req.user.id, Number(req.params.id), req.params.symbol);
    res.json({ success: true, message: 'Ativo removido da carteira.' });
  }),
};