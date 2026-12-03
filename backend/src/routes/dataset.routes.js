import { Router } from 'express';
import { datasetController } from '../controllers/dataset.controller.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createDatasetSchema, updateDatasetSchema } from '../validators/dataset.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', datasetController.list);
router.get('/:id', datasetController.getById);
router.post('/', authorize(['admin', 'analyst']), validate(createDatasetSchema), datasetController.create);
router.patch('/:id', authorize(['admin', 'analyst']), validate(updateDatasetSchema), datasetController.update);
router.delete('/:id', authorize(['admin', 'analyst']), datasetController.remove);

export default router;
