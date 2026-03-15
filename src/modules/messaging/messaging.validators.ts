import { body, param } from 'express-validator';

export const sendMessageValidators = [
  body('receiverId').isUUID().withMessage('Valid receiver ID required'),
  body('subject').optional().trim(),
  body('body').trim().notEmpty().withMessage('Message body is required'),
];

export const markReadValidators = [param('id').isUUID()];
