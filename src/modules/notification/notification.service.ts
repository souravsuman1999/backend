import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ForbiddenError } from '../../errors/AppError.js';
export type NotificationType = 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'APPLICATION_UPDATE' | 'MESSAGE' | 'PAYMENT';
import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination.js';
import type { PaginationQuery } from '../../types/index.js';

export const notificationService = {
  async create(userId: string, data: { type: NotificationType; title: string; body?: string; link?: string; metadata?: object }) {
    return prisma.notification.create({
      data: {
        userId,
        type: data.type as 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'APPLICATION_UPDATE' | 'MESSAGE' | 'PAYMENT',
        title: data.title,
        body: data.body,
        link: data.link,
        metadata: data.metadata as object | undefined,
      },
    });
  },

  async listByUser(userId: string, query: PaginationQuery, unreadOnly?: boolean) {
    const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(query);
    const where = { userId, ...(unreadOnly && { isRead: false }) };
    const [items, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.notification.count({ where }),
    ]);
    const meta = buildPaginationMeta(total, page, limit);
    const unreadCount = await prisma.notification.count({ where: { userId, isRead: false } });
    return { data: items, pagination: { page, limit, ...meta }, unreadCount };
  },

  async getById(notificationId: string, requestUserId: string) {
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });
    if (!notification) throw new NotFoundError('Notification not found');
    if (notification.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    if (!notification.isRead) {
      await prisma.notification.update({
        where: { id: notificationId },
        data: { isRead: true, readAt: new Date() },
      });
    }
    return { ...notification, isRead: true };
  },

  async markRead(notificationId: string, requestUserId: string) {
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });
    if (!notification) throw new NotFoundError('Notification not found');
    if (notification.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    return prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true, readAt: new Date() },
    });
  },

  async markAllRead(userId: string) {
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
    return { marked: true };
  },
};
