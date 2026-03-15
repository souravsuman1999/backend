import { Router } from 'express';
import { applicationController } from './application.controller.js';
import { authMiddleware, requireStudent, requireAdminOrConsultant, validate } from '../../middlewares/index.js';
import {
  createApplicationValidators,
  updateStatusValidators,
  updateApplicationValidators,
} from './application.validators.js';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.get('/my', requireStudent, applicationController.listMy);
router.get('/student/:studentId', requireAdminOrConsultant, applicationController.listByStudent);
router.post('/student/:studentId', requireStudent, validate(createApplicationValidators), applicationController.create);

router.get('/:id', applicationController.getById);
router.patch('/:id', validate(updateApplicationValidators), applicationController.update);
router.patch('/:id/status', requireAdminOrConsultant, validate(updateStatusValidators), applicationController.updateStatus);

export const applicationRoutes = router;
