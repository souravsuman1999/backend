import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ForbiddenError } from '../../errors/AppError.js';
import type { Role } from '../../types/index.js';
import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination.js';
import type { PaginationQuery } from '../../types/index.js';

export const consultantService = {
  async getProfile(consultantId: string, requestUserId: string, requestRole: Role) {
    if (requestRole !== 'ADMIN' && requestRole !== 'CONSULTANT') {
      throw new ForbiddenError('Access denied');
    }
    if (requestRole === 'CONSULTANT') {
      const consultant = await prisma.consultant.findUnique({ where: { userId: requestUserId } });
      if (!consultant || consultant.id !== consultantId) {
        throw new ForbiddenError('Access denied');
      }
    }
    const consultant = await prisma.consultant.findUnique({
      where: { id: consultantId },
      include: {
        user: { select: { id: true, email: true, role: true, isActive: true } },
        _count: { select: { students: true } },
      },
    });
    if (!consultant) throw new NotFoundError('Consultant not found');
    return consultant;
  },

  async updateProfile(
    consultantId: string,
    requestUserId: string,
    data: { firstName?: string; lastName?: string; phone?: string; avatarUrl?: string; bio?: string; expertise?: string[] }
  ) {
    const consultant = await prisma.consultant.findUnique({ where: { id: consultantId } });
    if (!consultant) throw new NotFoundError('Consultant not found');
    if (consultant.userId !== requestUserId) {
      throw new ForbiddenError('Can only update your own profile');
    }
    return prisma.consultant.update({
      where: { id: consultantId },
      data: {
        ...(data.firstName !== undefined && { firstName: data.firstName }),
        ...(data.lastName !== undefined && { lastName: data.lastName }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
        ...(data.bio !== undefined && { bio: data.bio }),
        ...(data.expertise !== undefined && { expertise: data.expertise }),
      },
      include: { user: { select: { id: true, email: true, role: true } } },
    });
  },

  async listConsultants(requestRole: Role, query: PaginationQuery) {
    if (requestRole !== 'ADMIN') {
      throw new ForbiddenError('Only admin can list consultants');
    }
    const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(query);
    const [items, total] = await Promise.all([
      prisma.consultant.findMany({
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          user: { select: { email: true, isActive: true } },
          _count: { select: { students: true } },
        },
      }),
      prisma.consultant.count(),
    ]);
    const meta = buildPaginationMeta(total, page, limit);
    return { data: items, pagination: { page, limit, ...meta } };
  },
};
