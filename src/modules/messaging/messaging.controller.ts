import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import { messagingService } from './messaging.service.js';

export const messagingController = {
  send: asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = await messagingService.send(req.userId!, req.body);
    res.status(201).json({ success: true, data });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await messagingService.getById(id, req.userId!);
    res.json({ success: true, data });
  }),

  listInbox: asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await messagingService.listInbox(
      req.userId!,
      req.query as import('../../types/index.js').PaginationQuery
    );
    res.json({ success: true, ...result });
  }),

  listSent: asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await messagingService.listSent(
      req.userId!,
      req.query as import('../../types/index.js').PaginationQuery
    );
    res.json({ success: true, ...result });
  }),

  markRead: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await messagingService.markRead(id, req.userId!);
    res.json({ success: true, data });
  }),
};
