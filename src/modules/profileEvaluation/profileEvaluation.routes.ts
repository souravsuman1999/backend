import { Router } from 'express';
import { profileEvaluationController } from './profileEvaluation.controller.js';
import { authMiddleware } from '../../middlewares/index.js';

const router = Router();
router.use(authMiddleware);

router.post('/', profileEvaluationController.create);
router.get('/', profileEvaluationController.list);
router.get('/:id', profileEvaluationController.getById);

export const profileEvaluationRoutes = router;
