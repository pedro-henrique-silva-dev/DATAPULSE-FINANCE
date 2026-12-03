import { Router } from 'express';
import { recordController } from '../controllers/record.controller.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  createRecordSchema,
  updateRecordSchema,
  listRecordsQuerySchema,
} from '../validators/record.validator.js';

const router = Router();

router.use(authenticate);

router.get(
  '/export',
  authorize(['admin', 'analyst']),
  validate(listRecordsQuerySchema, 'query'),
  recordController.exportCsv
);
router.get('/', validate(listRecordsQuerySchema, 'query'), recordController.list);
router.get('/:id', recordController.getById);
router.post('/', authorize(['admin', 'analyst']), validate(createRecordSchema), recordController.create);
router.patch('/:id', authorize(['admin', 'analyst']), validate(updateRecordSchema), recordController.update);
router.delete('/:id', authorize(['admin', 'analyst']), recordController.remove);

export default router;
