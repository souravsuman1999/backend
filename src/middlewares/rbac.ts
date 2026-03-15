import type { Response, NextFunction } from 'express';
import { ForbiddenError } from '../errors/AppError.js';
import type { Role } from '../types/index.js';
import type { AuthRequest } from './auth.js';

/**
 * Restrict route access to given roles
 */
export function requireRoles(...allowedRoles: Role[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.userId || !req.userRole) {
      next(new ForbiddenError('Authentication required'));
      return;
    }
    if (!allowedRoles.includes(req.userRole as Role)) {
      next(new ForbiddenError('Insufficient permissions'));
      return;
    }
    next();
  };
}

export const requireAdmin = requireRoles('ADMIN');
export const requireConsultant = requireRoles('CONSULTANT');
export const requireStudent = requireRoles('STUDENT');
export const requireAdminOrConsultant = requireRoles('ADMIN', 'CONSULTANT');
