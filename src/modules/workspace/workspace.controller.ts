import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import type { Role } from '../../types/index.js';
import { workspaceService } from './workspace.service.js';

export const workspaceController = {
  get: asyncHandler(async (req: AuthRequest, res: Response) => {
    const studentSchoolId = req.query.studentSchoolId as string;
    const data = await workspaceService.getByStudentSchoolId(
      studentSchoolId,
      req.userId!,
      req.userRole as Role
    );
    res.json({ success: true, data });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await workspaceService.getById(
      id,
      req.userId!,
      req.userRole as Role
    );
    res.json({ success: true, data });
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await workspaceService.update(
      id,
      req.userId!,
      req.userRole as Role,
      req.body
    );
    res.json({ success: true, data });
  }),
};
