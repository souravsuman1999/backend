import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import { studentSchoolService } from './studentSchool.service.js';

export const studentSchoolController = {
  select: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { schoolId } = req.body;
    const result = await studentSchoolService.select(req.userId!, schoolId);
    res.status(201).json({ success: true, ...result });
  }),

  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await studentSchoolService.list(
      req.userId!,
      req.userRole!
    );
    res.json({ success: true, ...result });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await studentSchoolService.getById(req.userId!, id);
    res.json({ success: true, data });
  }),
};
