import { body, param } from 'express-validator';

export const createEssayValidators = [
  param('applicationId').isUUID(),
  body('prompt').trim().notEmpty().withMessage('Prompt is required'),
  body('wordLimit').optional().isInt({ min: 1, max: 2000 }),
  body('content').optional().trim(),
];

export const updateEssayValidators = [
  param('id').isUUID(),
  body('content').optional().trim(),
  body('prompt').optional().trim().notEmpty(),
  body('wordLimit').optional().isInt({ min: 1, max: 2000 }),
];
