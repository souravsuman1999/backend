import { Router } from 'express';
import { notificationController } from './notification.controller.js';
import { authMiddleware } from '../../middlewares/index.js';

const router = Router();

router.use(authMiddleware);

router.get('/', notificationController.list);
router.get('/:id', notificationController.getById);
router.patch('/:id/read', notificationController.markRead);
router.patch('/read-all', notificationController.markAllRead);

export const notificationRoutes = router;
