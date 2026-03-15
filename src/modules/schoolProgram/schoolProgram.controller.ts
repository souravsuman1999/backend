import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import type { Role } from '../../types/index.js';
import { schoolProgramService } from './schoolProgram.service.js';

export const schoolProgramController = {
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = await schoolProgramService.create(
      req.body,
      req.userRole as Role
    );
    res.status(201).json({ success: true, data });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await schoolProgramService.getById(id, req.userRole as Role);
    res.json({ success: true, data });
  }),

  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await schoolProgramService.list(
      req.query as import('../../types/index.js').PaginationQuery
    );
    res.json({ success: true, ...result });
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await schoolProgramService.update(
      id,
      req.userRole as Role,
      req.body
    );
    res.json({ success: true, data });
  }),

  addEssay: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await schoolProgramService.addEssay(
      id,
      req.userRole as Role,
      req.body
    );
    res.status(201).json({ success: true, data });
  }),
};
