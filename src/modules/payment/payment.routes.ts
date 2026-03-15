import { Router } from 'express';
import { paymentController } from './payment.controller.js';
import { authMiddleware, requireStudent, requireAdminOrConsultant, validate } from '../../middlewares/index.js';
import { createOrderValidators, verifyPaymentValidators } from './payment.validators.js';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.post('/orders', requireStudent, validate(createOrderValidators), paymentController.createOrder);
router.post('/verify', requireStudent, validate(verifyPaymentValidators), paymentController.verifyPayment);
router.get('/my', requireStudent, paymentController.listMy);
router.get('/student/:studentId', requireAdminOrConsultant, paymentController.listByStudent);

export const paymentRoutes = router;
