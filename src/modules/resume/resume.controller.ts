import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import type { Role } from '../../types/index.js';
import { resumeService } from './resume.service.js';
import { prisma } from '../../lib/prisma.js';

export const resumeController = {
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const student = await prisma.student.findUnique({ where: { userId: req.userId! } });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }
    const data = await resumeService.create(student.id, req.userId!, req.body);
    res.status(201).json({ success: true, data });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await resumeService.getById(
      id,
      req.userId!,
      req.userRole as Role
    );
    res.json({ success: true, data });
  }),

  listMy: asyncHandler(async (req: AuthRequest, res: Response) => {
    const student = await prisma.student.findUnique({ where: { userId: req.userId! } });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }
    const data = await resumeService.listByStudent(
      student.id,
      req.userId!,
      req.userRole as Role
    );
    res.json({ success: true, data });
  }),

  listByStudent: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { studentId } = req.params;
    const data = await resumeService.listByStudent(
      studentId,
      req.userId!,
      req.userRole as Role
    );
    res.json({ success: true, data });
  }),

  setPrimary: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const student = await prisma.student.findUnique({ where: { userId: req.userId! } });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }
    const data = await resumeService.setPrimary(id, student.id, req.userId!);
    res.json({ success: true, data });
  }),

  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    await resumeService.delete(id, req.userId!);
    res.json({ success: true, message: 'Resume deleted' });
  }),
};
