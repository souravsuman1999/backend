import { Router } from 'express';
import { interviewController } from './interview.controller.js';
import { authMiddleware, requireStudent, requireAdminOrConsultant, validate } from '../../middlewares/index.js';
import { createOrUpdateInterviewValidators, updateFeedbackValidators } from './interview.validators.js';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.get('/application/:applicationId', interviewController.getByApplication);
router.put('/application/:applicationId', requireStudent, validate(createOrUpdateInterviewValidators), interviewController.createOrUpdate);
router.post('/application/:applicationId/ai-prep', requireStudent, interviewController.generateAiPrep);
router.patch('/application/:applicationId/feedback', requireAdminOrConsultant, validate(updateFeedbackValidators), interviewController.updateFeedback);

export const interviewRoutes = router;
