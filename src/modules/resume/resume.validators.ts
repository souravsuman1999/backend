import { body, param } from 'express-validator';

export const createResumeValidators = [
  body('fileUrl').trim().notEmpty().withMessage('File URL is required'),
  body('title').optional().trim(),
  body('fileKey').optional().trim(),
  body('fileName').optional().trim(),
  body('fileSize').optional().isInt({ min: 0 }),
  body('isPrimary').optional().isBoolean(),
];

export const updateResumeValidators = [
  param('id').isUUID(),
  body('title').optional().trim().notEmpty(),
  body('isPrimary').optional().isBoolean(),
];
