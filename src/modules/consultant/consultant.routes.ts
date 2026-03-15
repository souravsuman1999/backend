import { Router } from 'express';
import { consultantController } from './consultant.controller.js';
import { authMiddleware, requireAdmin, requireConsultant, validate } from '../../middlewares/index.js';
import { updateProfileValidators } from './consultant.validators.js';

const router = Router();

router.use(authMiddleware);

router.get('/me', requireConsultant, consultantController.getMyProfile);
router.get('/:id', consultantController.getProfile);
router.patch('/:id', requireConsultant, validate(updateProfileValidators), consultantController.updateProfile);
router.get('/', requireAdmin, consultantController.list);

export const consultantRoutes = router;
