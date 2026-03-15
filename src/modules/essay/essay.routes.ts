import { Router } from 'express';
import { essayController } from './essay.controller.js';
import { authMiddleware, requireStudent, validate } from '../../middlewares/index.js';
import { createEssayValidators, updateEssayValidators } from './essay.validators.js';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.get('/application/:applicationId', essayController.listByApplication);
router.post('/application/:applicationId', requireStudent, validate(createEssayValidators), essayController.create);

router.get('/:id', essayController.getById);
router.patch('/:id', requireStudent, validate(updateEssayValidators), essayController.update);
router.post('/:id/ai-feedback', requireStudent, essayController.getAiFeedback);

export const essayRoutes = router;
