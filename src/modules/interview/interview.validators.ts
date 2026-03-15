import { body, param } from 'express-validator';

export const createOrUpdateInterviewValidators = [
  param('applicationId').isUUID(),
  body('scheduledAt').optional().isISO8601(),
  body('type').optional().trim(),
  body('preparationNotes').optional().trim(),
  body('feedback').optional().trim(),
];

export const updateFeedbackValidators = [
  param('applicationId').isUUID(),
  body('feedback').trim().notEmpty().withMessage('Feedback is required'),
];
