import { body } from 'express-validator';

export const selectSchoolValidators = [
  body('schoolId').isUUID().withMessage('Valid school ID is required'),
];
