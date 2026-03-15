import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ForbiddenError } from '../../errors/AppError.js';
import type { Role } from '../../types/index.js';

export const resumeAiService = {
  async create(userId: string, data: { title: string; content: object; fileUrl?: string }) {
    return prisma.resumeAi.create({
      data: {
        userId,
        title: data.title,
        content: data.content as object,
        fileUrl: data.fileUrl ?? null,
      },
    });
  },

  async getById(id: string, requestUserId: string, requestRole: Role) {
    const resume = await prisma.resumeAi.findUnique({
      where: { id },
      include: { user: true },
    });
    if (!resume) throw new NotFoundError('Resume not found');
    if (requestRole === 'STUDENT' && resume.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    if (requestRole === 'CONSULTANT') {
      const consultant = await prisma.consultant.findUnique({ where: { userId: requestUserId } });
      if (!consultant) throw new ForbiddenError('Access denied');
      const student = await prisma.student.findFirst({
        where: { userId: resume.userId, consultantId: consultant.id },
      });
      if (!student) throw new ForbiddenError('Access denied');
    }
    return resume;
  },

  async listMy(userId: string) {
    return prisma.resumeAi.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  },

  async listForConsultant(requestUserId: string) {
    const consultant = await prisma.consultant.findUnique({ where: { userId: requestUserId } });
    if (!consultant) return [];
    const students = await prisma.student.findMany({
      where: { consultantId: consultant.id },
      select: { userId: true },
    });
    const userIds = students.map((s) => s.userId);
    if (userIds.length === 0) return [];
    return prisma.resumeAi.findMany({
      where: { userId: { in: userIds } },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            student: {
              select: { firstName: true, lastName: true },
            },
          },
        },
      },
    });
  },

  async listAll() {
    return prisma.resumeAi.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            student: {
              select: { firstName: true, lastName: true },
            },
          },
        },
      },
    });
  },

  async update(
    id: string,
    requestUserId: string,
    data: { title?: string; content?: object; fileUrl?: string }
  ) {
    const resume = await prisma.resumeAi.findUnique({ where: { id } });
    if (!resume) throw new NotFoundError('Resume not found');
    if (resume.userId !== requestUserId) throw new ForbiddenError('Access denied');
    return prisma.resumeAi.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.content !== undefined && { content: data.content as object }),
        ...(data.fileUrl !== undefined && { fileUrl: data.fileUrl }),
      },
    });
  },

  async delete(id: string, requestUserId: string) {
    const resume = await prisma.resumeAi.findUnique({ where: { id } });
    if (!resume) throw new NotFoundError('Resume not found');
    if (resume.userId !== requestUserId) throw new ForbiddenError('Access denied');
    await prisma.resumeAi.delete({ where: { id } });
    return { deleted: true };
  },
};
