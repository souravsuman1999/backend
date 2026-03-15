import { body, param, query } from 'express-validator';

export const getWorkspaceValidators = [
  query('studentSchoolId').isUUID().withMessage('Valid studentSchoolId is required'),
];

export const updateWorkspaceValidators = [
  param('id').isUUID().withMessage('Valid workspace ID is required'),
  body('essayStatus').optional().trim(),
  body('resumeStatus').optional().trim(),
  body('lorStatus').optional().trim(),
  body('interviewStatus').optional().trim(),
  body('finalStatus').optional().trim(),
];
