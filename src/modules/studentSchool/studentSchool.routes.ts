import { Router } from 'express';
import { studentSchoolController } from './studentSchool.controller.js';
import { authMiddleware, requireStudent, validate } from '../../middlewares/index.js';
import { selectSchoolValidators } from './studentSchool.validators.js';

const router = Router();

router.use(authMiddleware);

router.post(
  '/select',
  requireStudent,
  validate(selectSchoolValidators),
  studentSchoolController.select
);
router.get('/list', requireStudent, studentSchoolController.list);
router.get('/:id', requireStudent, studentSchoolController.getById);

export const studentSchoolRoutes = router;
