import { body, param } from 'express-validator';

export const updateProfileValidators = [
  param('id').isUUID().withMessage('Invalid student ID'),
  body('firstName').optional().trim().notEmpty(),
  body('lastName').optional().trim().notEmpty(),
  body('phone').optional().trim().isMobilePhone('any'),
  body('avatarUrl').optional().trim().isURL(),
  body('profile').optional().isObject(),
];

export const assignConsultantValidators = [
  body('studentId').isUUID().withMessage('Valid student ID required'),
  body('consultantId').isUUID().withMessage('Valid consultant ID required'),
];
