import { Router } from 'express';
import { knowledgeController } from './knowledge.controller.js';
import { authMiddleware, requireAdmin, requireAdminOrConsultant, validate } from '../../middlewares/index.js';
import { createArticleValidators, updateArticleValidators } from './knowledge.validators.js';

const router = Router();

router.use(authMiddleware);

router.get('/', knowledgeController.list);
router.get('/slug/:slug', knowledgeController.getBySlug);
router.get('/:id', knowledgeController.getById);

router.post('/', requireAdminOrConsultant, validate(createArticleValidators), knowledgeController.create);
router.patch('/:id', requireAdminOrConsultant, validate(updateArticleValidators), knowledgeController.update);
router.delete('/:id', requireAdmin, knowledgeController.delete);

export const knowledgeRoutes = router;
