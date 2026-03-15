import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ForbiddenError } from '../../errors/AppError.js';
import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination.js';
import type { PaginationQuery } from '../../types/index.js';

export const messagingService = {
  async send(senderId: string, data: { receiverId: string; subject?: string; body: string }) {
    const receiver = await prisma.user.findUnique({ where: { id: data.receiverId } });
    if (!receiver) throw new NotFoundError('Receiver not found');
    return prisma.message.create({
      data: {
        senderId,
        receiverId: data.receiverId,
        subject: data.subject,
        body: data.body,
      },
      include: {
        receiver: {
          select: {
            id: true,
            email: true,
            student: { select: { firstName: true, lastName: true } },
            consultant: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });
  },

  async getById(messageId: string, requestUserId: string) {
    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            student: { select: { firstName: true, lastName: true } },
            consultant: { select: { firstName: true, lastName: true } },
          },
        },
        receiver: {
          select: {
            id: true,
            email: true,
            student: { select: { firstName: true, lastName: true } },
            consultant: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });
    if (!message) throw new NotFoundError('Message not found');
    if (message.senderId !== requestUserId && message.receiverId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    if (message.receiverId === requestUserId && !message.isRead) {
      await prisma.message.update({
        where: { id: messageId },
        data: { isRead: true, readAt: new Date() },
      });
    }
    return message;
  },

  async listInbox(requestUserId: string, query: PaginationQuery) {
    const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(query);
    const [items, total] = await Promise.all([
      prisma.message.findMany({
        where: { receiverId: requestUserId },
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          sender: {
            select: {
              id: true,
              email: true,
              student: { select: { firstName: true, lastName: true } },
              consultant: { select: { firstName: true, lastName: true } },
            },
          },
        },
      }),
      prisma.message.count({ where: { receiverId: requestUserId } }),
    ]);
    const meta = buildPaginationMeta(total, page, limit);
    return { data: items, pagination: { page, limit, ...meta } };
  },

  async listSent(requestUserId: string, query: PaginationQuery) {
    const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(query);
    const [items, total] = await Promise.all([
      prisma.message.findMany({
        where: { senderId: requestUserId },
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          receiver: {
            select: {
              id: true,
              email: true,
              student: { select: { firstName: true, lastName: true } },
              consultant: { select: { firstName: true, lastName: true } },
            },
          },
        },
      }),
      prisma.message.count({ where: { senderId: requestUserId } }),
    ]);
    const meta = buildPaginationMeta(total, page, limit);
    return { data: items, pagination: { page, limit, ...meta } };
  },

  async markRead(messageId: string, requestUserId: string) {
    const message = await prisma.message.findUnique({ where: { id: messageId } });
    if (!message) throw new NotFoundError('Message not found');
    if (message.receiverId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    return prisma.message.update({
      where: { id: messageId },
      data: { isRead: true, readAt: new Date() },
    });
  },
};
