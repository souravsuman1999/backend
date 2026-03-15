import { body } from 'express-validator';

export const createResumeAiValidators = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('content').isObject().withMessage('Content must be an object'),
  body('fileUrl').optional().trim(),
];

export const updateResumeAiValidators = [
  body('title').optional().trim().notEmpty(),
  body('content').optional().isObject(),
  body('fileUrl').optional().trim(),
];
