import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ForbiddenError } from '../../errors/AppError.js';
import type { Role } from '../../types/index.js';
import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination.js';
import type { PaginationQuery } from '../../types/index.js';

export const studentService = {
  async getProfile(studentId: string, requestUserId: string, requestRole: Role) {
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        user: { select: { id: true, email: true, role: true, isActive: true, lastLoginAt: true } },
        consultant: { select: { id: true, firstName: true, lastName: true } },
      },
    });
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
    return student;
  },

  async updateProfile(
    studentId: string,
    requestUserId: string,
    data: { firstName?: string; lastName?: string; phone?: string; avatarUrl?: string; profile?: object }
  ) {
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundError('Student not found');
    if (student.userId !== requestUserId) {
      throw new ForbiddenError('Can only update your own profile');
    }
    return prisma.student.update({
      where: { id: studentId },
      data: {
        ...(data.firstName !== undefined && { firstName: data.firstName }),
        ...(data.lastName !== undefined && { lastName: data.lastName }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
        ...(data.profile !== undefined && { profile: data.profile as object }),
      },
      include: { user: { select: { id: true, email: true, role: true } } },
    });
  },

  async listStudents(requestRole: Role, consultantId: string | null, query: PaginationQuery) {
    if (requestRole !== 'ADMIN' && requestRole !== 'CONSULTANT') {
      throw new ForbiddenError('Insufficient permissions');
    }
    const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(query);
    const where = requestRole === 'CONSULTANT' && consultantId ? { consultantId } : {};
    const [items, total] = await Promise.all([
      prisma.student.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          user: { select: { email: true, isActive: true } },
          consultant: { select: { firstName: true, lastName: true } },
        },
      }),
      prisma.student.count({ where }),
    ]);
    const meta = buildPaginationMeta(total, page, limit);
    return { data: items, pagination: { page, limit, ...meta } };
  },

  async assignConsultant(studentId: string, consultantId: string, requestRole: Role) {
    if (requestRole !== 'ADMIN') {
      throw new ForbiddenError('Only admin can assign consultants');
    }
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundError('Student not found');
    const consultant = await prisma.consultant.findUnique({ where: { id: consultantId } });
    if (!consultant) throw new NotFoundError('Consultant not found');
    return prisma.student.update({
      where: { id: studentId },
      data: { consultantId },
      include: { consultant: true, user: { select: { email: true } } },
    });
  },
};
