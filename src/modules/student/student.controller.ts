import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import { studentService } from './student.service.js';
import type { Role } from '../../types/index.js';
import { prisma } from '../../lib/prisma.js';

export const studentController = {
  getProfile: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const profile = await studentService.getProfile(
      id,
      req.userId!,
      req.userRole as Role
    );
    res.json({ success: true, data: profile });
  }),

  getMyProfile: asyncHandler(async (req: AuthRequest, res: Response) => {
    const student = await prisma.student.findUnique({ where: { userId: req.userId! } });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }
    const profile = await studentService.getProfile(
      student.id,
      req.userId!,
      req.userRole as Role
    );
    res.json({ success: true, data: profile });
  }),

  updateProfile: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await studentService.updateProfile(id, req.userId!, req.body);
    res.json({ success: true, data });
  }),

  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const consultant = await prisma.consultant.findUnique({ where: { userId: req.userId! } });
    const result = await studentService.listStudents(
      req.userRole as Role,
      consultant?.id ?? null,
      req.query as import('../../types/index.js').PaginationQuery
    );
    res.json({ success: true, ...result });
  }),

  assignConsultant: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { studentId, consultantId } = req.body;
    const data = await studentService.assignConsultant(
      studentId,
      consultantId,
      req.userRole as Role
    );
    res.json({ success: true, data });
  }),
};
