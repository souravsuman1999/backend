import { Router } from 'express';
import { schoolController } from './school.controller.js';
import { authMiddleware, requireAdmin, validate } from '../../middlewares/index.js';
import { createSchoolValidators, updateSchoolValidators } from './school.validators.js';

const router = Router();

router.use(authMiddleware);

router.get('/', schoolController.list);
router.get('/:id', schoolController.getById);

router.post('/', requireAdmin, validate(createSchoolValidators), schoolController.create);
router.patch('/:id', requireAdmin, validate(updateSchoolValidators), schoolController.update);
router.delete('/:id', requireAdmin, schoolController.delete);

export const schoolRoutes = router;
