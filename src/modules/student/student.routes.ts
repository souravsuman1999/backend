import { Router } from 'express';
import { studentController } from './student.controller.js';
import { authMiddleware, requireAdmin, requireAdminOrConsultant, requireStudent, validate } from '../../middlewares/index.js';
import { updateProfileValidators, assignConsultantValidators } from './student.validators.js';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.get('/me', requireStudent, studentController.getMyProfile);
router.get('/:id', studentController.getProfile);
router.patch('/:id', requireStudent, validate(updateProfileValidators), studentController.updateProfile);

router.get('/', requireAdminOrConsultant, studentController.list);
router.post('/assign-consultant', requireAdmin, validate(assignConsultantValidators), studentController.assignConsultant);

export const studentRoutes = router;
