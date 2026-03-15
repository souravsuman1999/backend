import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import type { Role } from '../../types/index.js';
import { consultantService } from './consultant.service.js';
import { prisma } from '../../lib/prisma.js';

export const consultantController = {
  getProfile: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const profile = await consultantService.getProfile(
      id,
      req.userId!,
      req.userRole as Role
    );
    res.json({ success: true, data: profile });
  }),

  getMyProfile: asyncHandler(async (req: AuthRequest, res: Response) => {
    const consultant = await prisma.consultant.findUnique({ where: { userId: req.userId! } });
    if (!consultant) {
      res.status(404).json({ success: false, message: 'Consultant profile not found' });
      return;
    }
    const profile = await consultantService.getProfile(
      consultant.id,
      req.userId!,
      req.userRole as Role
    );
    res.json({ success: true, data: profile });
  }),

  updateProfile: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await consultantService.updateProfile(id, req.userId!, req.body);
    res.json({ success: true, data });
  }),

  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await consultantService.listConsultants(
      req.userRole as Role,
      req.query as import('../../types/index.js').PaginationQuery
    );
    res.json({ success: true, ...result });
  }),
};
