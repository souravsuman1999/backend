import { Router } from 'express';
import { adminController } from './admin.controller.js';
import { authMiddleware, requireAdmin, validate } from '../../middlewares/index.js';
import {
  listUsersValidators,
  createUserValidators,
  updateUserValidators,
  userIdParamValidators,
} from './admin.validators.js';

const router = Router();

router.use(authMiddleware, requireAdmin);

router.get('/users', validate(listUsersValidators), adminController.listUsers);
router.post('/users', validate(createUserValidators), adminController.createUser);
router.patch('/users/:id', validate(updateUserValidators), adminController.updateUser);
router.delete('/users/:id', validate(userIdParamValidators), adminController.deleteUser);

export const adminRoutes = router;

