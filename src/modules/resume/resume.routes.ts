import { Router } from 'express';
import { resumeController } from './resume.controller.js';
import { authMiddleware, requireStudent, requireAdminOrConsultant, validate } from '../../middlewares/index.js';
import { createResumeValidators } from './resume.validators.js';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.get('/my', requireStudent, resumeController.listMy);
router.post('/', requireStudent, validate(createResumeValidators), resumeController.create);

router.get('/student/:studentId', requireAdminOrConsultant, resumeController.listByStudent);

router.get('/:id', resumeController.getById);
router.patch('/:id/primary', requireStudent, resumeController.setPrimary);
router.delete('/:id', requireStudent, resumeController.delete);

export const resumeRoutes = router;
