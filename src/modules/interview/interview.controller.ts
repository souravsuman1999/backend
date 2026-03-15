import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import type { Role } from '../../types/index.js';
import { interviewService } from './interview.service.js';

export const interviewController = {
  getByApplication: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { applicationId } = req.params;
    const data = await interviewService.getByApplication(
      applicationId,
      req.userId!,
      req.userRole as Role
    );
    res.json({ success: true, data });
  }),

  createOrUpdate: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { applicationId } = req.params;
    const payload = { ...req.body };
    if (payload.scheduledAt) payload.scheduledAt = new Date(payload.scheduledAt);
    const data = await interviewService.createOrUpdate(applicationId, req.userId!, payload);
    res.json({ success: true, data });
  }),

  generateAiPrep: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { applicationId } = req.params;
    const data = await interviewService.generateAiPrep(applicationId, req.userId!);
    res.json({ success: true, data });
  }),

  updateFeedback: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { applicationId } = req.params;
    const { feedback } = req.body;
    const data = await interviewService.updateFeedback(
      applicationId,
      req.userId!,
      req.userRole as Role,
      feedback
    );
    res.json({ success: true, data });
  }),
};
