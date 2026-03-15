import { body, param } from 'express-validator';

export const createApplicationValidators = [
  param('studentId').isUUID().withMessage('Valid student ID required'),
  body('schoolId').isUUID().withMessage('Valid school ID required'),
  body('intakeYear').isInt({ min: 2024, max: 2030 }).withMessage('Valid intake year required'),
  body('intakeRound').optional().isInt({ min: 1, max: 5 }),
  body('consultantId').optional().isUUID(),
];

export const updateStatusValidators = [
  param('id').isUUID(),
  body('status').isIn(['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'INTERVIEW_SCHEDULED', 'ACCEPTED', 'REJECTED', 'WITHDRAWN']),
  body('submittedAt').optional().isISO8601(),
];

export const updateApplicationValidators = [
  param('id').isUUID(),
  body('notes').optional().trim(),
  body('metadata').optional().isObject(),
  body('consultantId').optional().isUUID(),
];
