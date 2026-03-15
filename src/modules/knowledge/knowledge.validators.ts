import { body, param } from 'express-validator';

export const createArticleValidators = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('summary').optional().trim(),
  body('content').trim().notEmpty().withMessage('Content is required'),
  body('category').optional().trim(),
  body('tags').optional().isArray(),
  body('tags.*').optional().trim().isString(),
  body('isPublished').optional().isBoolean(),
];

export const updateArticleValidators = [
  param('id').isUUID(),
  body('title').optional().trim().notEmpty(),
  body('summary').optional().trim(),
  body('content').optional().trim().notEmpty(),
  body('category').optional().trim(),
  body('tags').optional().isArray(),
  body('tags.*').optional().trim().isString(),
  body('isPublished').optional().isBoolean(),
];
