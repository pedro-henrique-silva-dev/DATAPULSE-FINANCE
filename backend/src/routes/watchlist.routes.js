import { Router } from 'express';
import { watchlistController } from '../controllers/watchlistController.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.get('/', authenticate, watchlistController.list);
router.post('/', authenticate, watchlistController.create);
router.post('/:id/assets', authenticate, watchlistController.addAsset);
router.delete('/:id/assets/:symbol', authenticate, watchlistController.removeAsset);

export default router;
