import { body, param } from 'express-validator';

export const updateProfileValidators = [
  param('id').isUUID().withMessage('Invalid consultant ID'),
  body('firstName').optional().trim().notEmpty(),
  body('lastName').optional().trim().notEmpty(),
  body('phone').optional().trim().isMobilePhone('any'),
  body('avatarUrl').optional().trim().isURL(),
  body('bio').optional().trim(),
  body('expertise').optional().isArray(),
  body('expertise.*').optional().trim().isString(),
];
