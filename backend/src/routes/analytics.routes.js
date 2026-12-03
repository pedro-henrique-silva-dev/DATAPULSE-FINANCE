import { Router } from 'express';
import { analyticsController } from '../controllers/analytics.controller.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate);

router.get('/summary', analyticsController.getSummary);
router.get('/audit-logs', authorize(['admin', 'analyst']), analyticsController.getAuditLogs);

export default router;
