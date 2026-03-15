import { body } from 'express-validator';

export const signupValidators = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/\d/)
    .withMessage('Password must contain a number'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('role').isIn(['student', 'consultant']).withMessage('Role must be student or consultant'),
];

export const registerStudentValidators = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/\d/)
    .withMessage('Password must contain a number'),
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('phone').optional().trim().isMobilePhone('any').withMessage('Invalid phone'),
];

export const registerConsultantValidators = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/\d/)
    .withMessage('Password must contain a number'),
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('phone').optional().trim().isMobilePhone('any').withMessage('Invalid phone'),
  body('bio').optional().trim(),
  body('expertise').optional().isArray().withMessage('Expertise must be an array'),
  body('expertise.*').optional().trim().isString(),
];

export const loginValidators = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const refreshTokenValidators = [
  body('refreshToken').optional().trim().notEmpty(),
];
