import { Router } from 'express';
import { workspaceController } from './workspace.controller.js';
import { authMiddleware, requireStudent, validate } from '../../middlewares/index.js';
import { getWorkspaceValidators, updateWorkspaceValidators } from './workspace.validators.js';

const router = Router();

router.use(authMiddleware);

router.get(
  '/get',
  validate(getWorkspaceValidators),
  workspaceController.get
);
router.patch(
  '/:id/update',
  requireStudent,
  validate(updateWorkspaceValidators),
  workspaceController.update
);

export const workspaceRoutes = router;
