import { Router } from 'express';
import { marketController } from '../controllers/marketController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.get('/assets', authenticate, marketController.listAssets);
router.get('/sync-history', authenticate, marketController.listSyncHistory);
router.get('/quotes/latest', authenticate, marketController.getLatestQuotes);
router.get('/quotes/:symbol', authenticate, marketController.getQuoteBySymbol);
router.get('/quotes/:symbol/history', authenticate, marketController.getHistory);
router.post('/sync', authenticate, marketController.syncQuotes);
router.post('/sync/:symbol', authenticate, marketController.syncAsset);
router.get('/market-status', authenticate, marketController.getMarketStatus);

export default router;