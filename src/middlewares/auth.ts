import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { UnauthorizedError } from '../errors/AppError.js';
import type { JwtPayload } from '../types/index.js';

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: string;
  email?: string;
}

export function authMiddleware(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    next(new UnauthorizedError('Authentication required'));
    return;
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret) as JwtPayload;
    if (decoded.type !== 'access') {
      next(new UnauthorizedError('Invalid token type'));
      return;
    }
    req.userId = decoded.sub;
    req.userRole = decoded.role;
    req.email = decoded.email;
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired token'));
  }
}
