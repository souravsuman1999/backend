import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import type { Role } from '../../types/index.js';
import { paymentService } from './payment.service.js';
import { prisma } from '../../lib/prisma.js';

export const paymentController = {
  createOrder: asyncHandler(async (req: AuthRequest, res: Response) => {
    const student = await prisma.student.findUnique({ where: { userId: req.userId! } });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }
    const data = await paymentService.createOrder(student.id, req.userId!, req.body);
    res.status(201).json({ success: true, data });
  }),

  verifyPayment: asyncHandler(async (req: AuthRequest, res: Response) => {
    const student = await prisma.student.findUnique({ where: { userId: req.userId! } });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }
    const data = await paymentService.verifyPayment(student.id, req.userId!, req.body);
    res.json({ success: true, data });
  }),

  listMy: asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await paymentService.listMyPayments(
      req.userId!,
      req.query as import('../../types/index.js').PaginationQuery
    );
    res.json({ success: true, ...result });
  }),

  listByStudent: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { studentId } = req.params;
    const result = await paymentService.listByStudent(
      studentId,
      req.userId!,
      req.userRole as Role,
      req.query as import('../../types/index.js').PaginationQuery
    );
    res.json({ success: true, ...result });
  }),
};
