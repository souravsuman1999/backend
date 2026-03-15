import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ForbiddenError, BadRequestError } from '../../errors/AppError.js';
import { razorpayService } from '../../services/payment/index.js';
import { config } from '../../config/index.js';
import type { Role } from '../../types/index.js';
import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination.js';
import type { PaginationQuery } from '../../types/index.js';

export const paymentService = {
  async createOrder(
    studentId: string,
    requestUserId: string,
    data: { amount: number; currency?: string; description?: string }
  ) {
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundError('Student not found');
    if (student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    const amountInPaise = Math.round(data.amount * 100);
    if (amountInPaise < 100) {
      throw new BadRequestError('Minimum amount is 1 INR');
    }
    const order = await razorpayService.createOrder({
      amount: amountInPaise,
      currency: data.currency ?? 'INR',
      receipt: `pay_${studentId}_${Date.now()}`,
      notes: { studentId, description: data.description ?? 'MBA admission service' },
    });
    await prisma.payment.create({
      data: {
        studentId,
        amount: data.amount,
        currency: data.currency ?? 'INR',
        razorpayOrderId: order.orderId,
        description: data.description,
      },
    });
    return {
      orderId: order.orderId,
      amount: order.amount,
      currency: order.currency,
      keyId: config.razorpay.keyId,
    };
  },

  async verifyPayment(
    studentId: string,
    requestUserId: string,
    data: { orderId: string; paymentId: string; signature: string }
  ) {
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundError('Student not found');
    if (student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    razorpayService.verifyPayment({
      orderId: data.orderId,
      paymentId: data.paymentId,
      signature: data.signature,
    });
    const payment = await prisma.payment.findUnique({
      where: { razorpayOrderId: data.orderId },
    });
    if (!payment) throw new NotFoundError('Payment record not found');
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'COMPLETED',
        razorpayPaymentId: data.paymentId,
        razorpaySignature: data.signature,
      },
    });
    return { success: true, paymentId: payment.id };
  },

  async listByStudent(studentId: string, requestUserId: string, requestRole: Role, query: PaginationQuery) {
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundError('Student not found');
    if (requestRole === 'STUDENT' && student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    if (requestRole === 'CONSULTANT') {
      const consultant = await prisma.consultant.findUnique({ where: { userId: requestUserId } });
      if (!consultant || student.consultantId !== consultant.id) {
        throw new ForbiddenError('Access denied');
      }
    }
    const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(query);
    const [items, total] = await Promise.all([
      prisma.payment.findMany({
        where: { studentId },
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.payment.count({ where: { studentId } }),
    ]);
    const meta = buildPaginationMeta(total, page, limit);
    return { data: items, pagination: { page, limit, ...meta } };
  },

  async listMyPayments(requestUserId: string, query: PaginationQuery) {
    const student = await prisma.student.findUnique({ where: { userId: requestUserId } });
    if (!student) throw new NotFoundError('Student profile not found');
    return this.listByStudent(student.id, requestUserId, 'STUDENT', query);
  },
};
