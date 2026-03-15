import { Router } from 'express';
import { messagingController } from './messaging.controller.js';
import { authMiddleware, validate } from '../../middlewares/index.js';
import { sendMessageValidators, markReadValidators } from './messaging.validators.js';

const router = Router();

router.use(authMiddleware);

router.post('/', validate(sendMessageValidators), messagingController.send);
router.get('/inbox', messagingController.listInbox);
router.get('/sent', messagingController.listSent);
router.get('/:id', messagingController.getById);
router.patch('/:id/read', validate(markReadValidators), messagingController.markRead);

export const messagingRoutes = router;
