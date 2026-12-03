import { Router } from 'express';
import { portfolioController } from '../controllers/portfolioController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.post('/', authenticate, portfolioController.create);
router.get('/', authenticate, portfolioController.list);
router.get('/:id', authenticate, portfolioController.get);
router.post('/:id/assets', authenticate, portfolioController.addAsset);
router.delete('/:id/assets/:symbol', authenticate, portfolioController.removeAsset);

export default router;