import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import type { Role } from '../../types/index.js';
import { schoolService } from './school.service.js';

export const schoolController = {
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = await schoolService.create(req.body);
    res.status(201).json({ success: true, data });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await schoolService.getById(id, req.userRole as Role);
    res.json({ success: true, data });
  }),

  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const activeOnly = req.query.active === 'true';
    const result = await schoolService.list(
      req.query as import('../../types/index.js').PaginationQuery,
      activeOnly
    );
    res.json({ success: true, ...result });
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await schoolService.update(
      id,
      req.userRole as Role,
      req.body
    );
    res.json({ success: true, data });
  }),

  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    await schoolService.delete(id, req.userRole as Role);
    res.json({ success: true, message: 'School deleted' });
  }),
};
