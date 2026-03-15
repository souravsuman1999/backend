import type { Request, Response, NextFunction } from 'express';

type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => void | Promise<void | Response>;

/**
 * Wraps async route handlers to catch errors and pass to error middleware
 */
export function asyncHandler(fn: AsyncRequestHandler): AsyncRequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
