import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import * as profileEvaluationService from './profileEvaluation.service.js';

export const profileEvaluationController = {
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = await profileEvaluationService.create(req.userId!, req.body);
    res.status(201).json({ success: true, data });
  }),

  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const data = await profileEvaluationService.listMy(req.userId!, limit);
    res.json({ success: true, data });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await profileEvaluationService.getById(id, req.userId!);
    if (!data) {
      res.status(404).json({ success: false, message: 'Evaluation not found' });
      return;
    }
    res.json({ success: true, data });
  }),
};
