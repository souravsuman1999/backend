import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import type { Role } from '../../types/index.js';
import { applicationService } from './application.service.js';

export const applicationController = {
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { studentId } = req.params;
    const data = await applicationService.create(req.userId!, studentId, req.body);
    res.status(201).json({ success: true, data });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await applicationService.getById(
      id,
      req.userId!,
      req.userRole as Role
    );
    res.json({ success: true, data });
  }),

  listMy: asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await applicationService.listMyApplications(
      req.userId!,
      req.query as import('../../types/index.js').PaginationQuery
    );
    res.json({ success: true, ...result });
  }),

  listByStudent: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { studentId } = req.params;
    const result = await applicationService.listByStudent(
      studentId,
      req.userId!,
      req.userRole as Role,
      req.query as import('../../types/index.js').PaginationQuery
    );
    res.json({ success: true, ...result });
  }),

  updateStatus: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { status, submittedAt } = req.body;
    const data = await applicationService.updateStatus(
      id,
      req.userRole as Role,
      status,
      submittedAt ? new Date(submittedAt) : undefined
    );
    res.json({ success: true, data });
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await applicationService.update(
      id,
      req.userId!,
      req.userRole as Role,
      req.body
    );
    res.json({ success: true, data });
  }),
};
