import { Router } from 'express';
import { authController } from './auth.controller.js';
import { authMiddleware, validate } from '../../middlewares/index.js';
import {
  signupValidators,
  registerStudentValidators,
  registerConsultantValidators,
  loginValidators,
  refreshTokenValidators,
} from './auth.validators.js';

const router = Router();

// Public routes (no auth required)
router.post('/signup', validate(signupValidators), authController.signup);
router.post('/register/student', validate(registerStudentValidators), authController.registerStudent);
router.post('/register/consultant', validate(registerConsultantValidators), authController.registerConsultant);
router.post('/login', validate(loginValidators), authController.login);
router.post('/refresh', validate(refreshTokenValidators), authController.refreshToken);

router.use(authMiddleware);
router.get('/me', authController.getMe);
router.post('/logout', authController.logout);

export const authRoutes = router;
