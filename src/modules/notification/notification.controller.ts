import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import { notificationService } from './notification.service.js';

export const notificationController = {
  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const unreadOnly = req.query.unread === 'true';
    const result = await notificationService.listByUser(
      req.userId!,
      req.query as import('../../types/index.js').PaginationQuery,
      unreadOnly
    );
    res.json({ success: true, ...result });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await notificationService.getById(id, req.userId!);
    res.json({ success: true, data });
  }),

  markRead: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await notificationService.markRead(id, req.userId!);
    res.json({ success: true, data });
  }),

  markAllRead: asyncHandler(async (req: AuthRequest, res: Response) => {
    await notificationService.markAllRead(req.userId!);
    res.json({ success: true, message: 'All notifications marked as read' });
  }),
};
