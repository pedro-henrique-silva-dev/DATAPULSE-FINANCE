import { Router } from 'express';
import { reportController } from '../controllers/report.controller.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createReportSchema } from '../validators/report.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', reportController.list);
router.post('/', authorize(['admin', 'analyst']), validate(createReportSchema), reportController.create);
router.delete('/:id', authorize(['admin', 'analyst']), reportController.remove);

export default router;
