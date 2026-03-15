import { body, param, query } from 'express-validator';

export const listUsersValidators = [
  query('role').optional().isIn(['ADMIN', 'CONSULTANT', 'STUDENT']),
  query('search').optional().isString().trim().isLength({ min: 1 }),
];

export const createUserValidators = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isString()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('role')
    .isIn(['ADMIN', 'CONSULTANT', 'STUDENT'])
    .withMessage('Role must be ADMIN, CONSULTANT, or STUDENT'),
  body('firstName').isString().trim().notEmpty().withMessage('First name is required'),
  body('lastName').isString().trim().notEmpty().withMessage('Last name is required'),
  body('phone').optional().isString().trim(),
  body('bio').optional().isString().trim(),
  body('expertise').optional().isArray(),
];

export const updateUserValidators = [
  param('id').isUUID().withMessage('Invalid user ID'),
  body('email').optional().isEmail().normalizeEmail(),
  body('role')
    .optional()
    .isIn(['ADMIN', 'CONSULTANT', 'STUDENT'])
    .withMessage('Role must be ADMIN, CONSULTANT, or STUDENT'),
  body('isActive').optional().isBoolean(),
];

export const userIdParamValidators = [
  param('id').isUUID().withMessage('Invalid user ID'),
];

