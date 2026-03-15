import { Router } from 'express';
import { resumeAiController } from './resumeAi.controller.js';
import { authMiddleware, requireStudent, validate } from '../../middlewares/index.js';
import { createResumeAiValidators, updateResumeAiValidators } from './resumeAi.validators.js';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.get('/', resumeAiController.list);
router.post('/', requireStudent, validate(createResumeAiValidators), resumeAiController.create);

router.get('/:id', resumeAiController.getById);
router.patch('/:id', requireStudent, validate(updateResumeAiValidators), resumeAiController.update);
router.delete('/:id', requireStudent, resumeAiController.delete);

export const resumeAiRoutes = router;
