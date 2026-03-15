import { body, param, query } from 'express-validator';

export const createSchoolProgramValidators = [
  body('name').trim().notEmpty().withMessage('School name is required'),
  body('country').optional().trim(),
  body('city').optional().trim(),
  body('ranking').optional().isInt({ min: 0 }),
  body('website').optional().trim().isURL(),
  body('programName').optional().trim(),
  body('duration').optional().trim(),
  body('intake').optional().trim(),
  body('deadline').optional().isISO8601(),
  body('gmatRequired').optional().isBoolean(),
  body('minGmat').optional().isInt({ min: 0 }),
  body('greAccepted').optional().isBoolean(),
  body('ieltsRequired').optional().isBoolean(),
  body('minIelts').optional().isFloat({ min: 0, max: 9 }),
  body('toeflRequired').optional().isBoolean(),
  body('workRequired').optional().isBoolean(),
  body('minExperience').optional().isInt({ min: 0 }),
  body('resumeRequired').optional().isBoolean(),
  body('lorRequired').optional().isBoolean(),
  body('lorCount').optional().isInt({ min: 0 }),
  body('transcriptRequired').optional().isBoolean(),
  body('interviewRequired').optional().isBoolean(),
  body('applicationFee').optional().isFloat({ min: 0 }),
];

export const updateSchoolProgramValidators = [
  param('id').isUUID().withMessage('Invalid school program ID'),
  body('name').optional().trim().notEmpty(),
  body('country').optional().trim(),
  body('city').optional().trim(),
  body('ranking').optional().isInt({ min: 0 }),
  body('website').optional().trim().isURL(),
  body('programName').optional().trim(),
  body('duration').optional().trim(),
  body('intake').optional().trim(),
  body('deadline').optional().isISO8601(),
  body('gmatRequired').optional().isBoolean(),
  body('minGmat').optional().isInt({ min: 0 }),
  body('greAccepted').optional().isBoolean(),
  body('ieltsRequired').optional().isBoolean(),
  body('minIelts').optional().isFloat({ min: 0, max: 9 }),
  body('toeflRequired').optional().isBoolean(),
  body('workRequired').optional().isBoolean(),
  body('minExperience').optional().isInt({ min: 0 }),
  body('resumeRequired').optional().isBoolean(),
  body('lorRequired').optional().isBoolean(),
  body('lorCount').optional().isInt({ min: 0 }),
  body('transcriptRequired').optional().isBoolean(),
  body('interviewRequired').optional().isBoolean(),
  body('applicationFee').optional().isFloat({ min: 0 }),
];

export const getSchoolProgramValidators = [
  param('id').isUUID().withMessage('Invalid school program ID'),
];

export const listSchoolProgramValidators = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('sortBy').optional().trim(),
  query('sortOrder').optional().isIn(['asc', 'desc']),
];

export const addEssayValidators = [
  param('id').isUUID().withMessage('Invalid school program ID'),
  body('title').trim().notEmpty().withMessage('Essay title is required'),
  body('question').trim().notEmpty().withMessage('Essay question is required'),
  body('wordLimit').optional().isInt({ min: 0 }),
];
