import { marketService } from '../services/marketService.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

export const marketController = {
  syncQuotes: asyncHandler(async (req, res) => {
    const result = await marketService.syncPriorityAssets();
    res.json({ success: true, data: result });
  }),

  syncAsset: asyncHandler(async (req, res) => {
    const { symbol } = req.params;
    const result = await marketService.syncAsset(symbol);
    res.json({ success: true, data: result });
  }),

  getLatestQuotes: asyncHandler(async (_req, res) => {
    const quotes = await marketService.getLatestQuotes();
    res.json({ success: true, data: quotes });
  }),

  getQuoteBySymbol: asyncHandler(async (req, res) => {
    const { symbol } = req.params;
    const quote = await marketService.getQuoteBySymbol(symbol);
    res.json({ success: true, data: quote });
  }),

  getHistory: asyncHandler(async (req, res) => {
    const { symbol } = req.params;
    const { start, end } = req.query;
    const history = await marketService.getHistory(symbol, start, end);
    res.json({ success: true, data: history });
  }),

  getMarketStatus: asyncHandler(async (_req, res) => {
    const status = await marketService.getMarketStatus();
    res.json({ success: true, data: status });
  }),

  listAssets: asyncHandler(async (_req, res) => {
    const assets = await marketService.listAssets();
    res.json({ success: true, data: assets });
  }),

  listSyncHistory: asyncHandler(async (_req, res) => {
    const history = await marketService.listSyncHistory();
    res.json({ success: true, data: history });
  }),
};