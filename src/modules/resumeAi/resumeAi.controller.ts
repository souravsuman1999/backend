import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import type { Role } from '../../types/index.js';
import { resumeAiService } from './resumeAi.service.js';

export const resumeAiController = {
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { title, content, fileUrl } = req.body;
    const data = await resumeAiService.create(req.userId!, { title, content, fileUrl });
    res.status(201).json({ success: true, data });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await resumeAiService.getById(
      id,
      req.userId!,
      req.userRole as Role
    );
    res.json({ success: true, data });
  }),

  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const role = req.userRole as Role;
    let data: unknown;
    if (role === 'STUDENT') {
      data = await resumeAiService.listMy(req.userId!);
    } else if (role === 'CONSULTANT') {
      data = await resumeAiService.listForConsultant(req.userId!);
    } else if (role === 'ADMIN') {
      data = await resumeAiService.listAll();
    } else {
      data = [];
    }
    res.json({ success: true, data });
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const { title, content, fileUrl } = req.body;
    const data = await resumeAiService.update(id, req.userId!, {
      title,
      content,
      fileUrl,
    });
    res.json({ success: true, data });
  }),

  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    await resumeAiService.delete(id, req.userId!);
    res.json({ success: true, message: 'Resume deleted' });
  }),
};
