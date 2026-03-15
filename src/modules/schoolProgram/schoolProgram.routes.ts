import { Router } from 'express';
import { schoolProgramController } from './schoolProgram.controller.js';
import { authMiddleware, requireAdmin, validate } from '../../middlewares/index.js';
import {
  createSchoolProgramValidators,
  updateSchoolProgramValidators,
  getSchoolProgramValidators,
  listSchoolProgramValidators,
  addEssayValidators,
} from './schoolProgram.validators.js';

const router = Router();

router.use(authMiddleware);

router.get(
  '/',
  validate(listSchoolProgramValidators),
  schoolProgramController.list
);
router.get(
  '/:id',
  validate(getSchoolProgramValidators),
  schoolProgramController.getById
);

router.post(
  '/create',
  requireAdmin,
  validate(createSchoolProgramValidators),
  schoolProgramController.create
);
router.patch(
  '/:id/update',
  requireAdmin,
  validate(updateSchoolProgramValidators),
  schoolProgramController.update
);
router.post(
  '/:id/add-essay',
  requireAdmin,
  validate(addEssayValidators),
  schoolProgramController.addEssay
);

export const schoolProgramRoutes = router;
