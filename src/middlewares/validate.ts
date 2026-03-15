import type { Request, Response, NextFunction } from 'express';
import { validationResult, type ValidationChain } from 'express-validator';
import { ValidationError } from '../errors/AppError.js';

export function validate(validations: ValidationChain[]) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    await Promise.all(validations.map((v) => v.run(req)));
    const errors = validationResult(req);
    if (errors.isEmpty()) {
      next();
      return;
    }
    const formatted = errors.array().map((e) => ({
      field: 'path' in e ? String(e.path) : undefined,
      message: e.msg,
    }));
    next(new ValidationError('Validation failed', formatted));
  };
}
