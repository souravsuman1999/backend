import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import type { Role } from '../../types/index.js';
import { essayService } from './essay.service.js';

export const essayController = {
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { applicationId } = req.params;
    const data = await essayService.create(req.userId!, applicationId, req.body);
    res.status(201).json({ success: true, data });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await essayService.getById(
      id,
      req.userId!,
      req.userRole as Role
    );
    res.json({ success: true, data });
  }),

  listByApplication: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { applicationId } = req.params;
    const data = await essayService.listByApplication(
      applicationId,
      req.userId!,
      req.userRole as Role
    );
    res.json({ success: true, data });
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await essayService.update(id, req.userId!, req.body);
    res.json({ success: true, data });
  }),

  getAiFeedback: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await essayService.getAiFeedback(id, req.userId!);
    res.json({ success: true, data });
  }),
};
