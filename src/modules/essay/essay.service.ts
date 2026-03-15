import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ForbiddenError } from '../../errors/AppError.js';
import { geminiService } from '../../services/ai/index.js';
import type { Role } from '../../types/index.js';

export const essayService = {
  async create(
    applicationId: string,
    requestUserId: string,
    data: { prompt: string; wordLimit?: number; content?: string }
  ) {
    const app = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { student: true },
    });
    if (!app) throw new NotFoundError('Application not found');
    if (app.student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    const wordCount = data.content ? data.content.trim().split(/\s+/).length : 0;
    return prisma.essay.create({
      data: {
        applicationId,
        prompt: data.prompt,
        wordLimit: data.wordLimit,
        content: data.content,
        wordCount,
      },
    });
  },

  async getById(essayId: string, requestUserId: string, requestRole: Role) {
    const essay = await prisma.essay.findUnique({
      where: { id: essayId },
      include: { application: { include: { student: true } } },
    });
    if (!essay) throw new NotFoundError('Essay not found');
    if (requestRole === 'STUDENT' && essay.application.student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    if (requestRole === 'CONSULTANT' && essay.application.consultantId) {
      const consultant = await prisma.consultant.findUnique({ where: { userId: requestUserId } });
      if (!consultant || essay.application.consultantId !== consultant.id) {
        throw new ForbiddenError('Access denied');
      }
    }
    return essay;
  },

  async listByApplication(applicationId: string, requestUserId: string, requestRole: Role) {
    const app = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { student: true },
    });
    if (!app) throw new NotFoundError('Application not found');
    if (requestRole === 'STUDENT' && app.student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    if (requestRole === 'CONSULTANT' && app.consultantId) {
      const consultant = await prisma.consultant.findUnique({ where: { userId: requestUserId } });
      if (!consultant || app.consultantId !== consultant.id) {
        throw new ForbiddenError('Access denied');
      }
    }
    return prisma.essay.findMany({
      where: { applicationId },
      orderBy: { createdAt: 'desc' },
    });
  },

  async update(
    essayId: string,
    requestUserId: string,
    data: { content?: string; prompt?: string; wordLimit?: number }
  ) {
    const essay = await prisma.essay.findUnique({
      where: { id: essayId },
      include: { application: { include: { student: true } } },
    });
    if (!essay) throw new NotFoundError('Essay not found');
    if (essay.application.student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    const wordCount = data.content !== undefined
      ? data.content.trim().split(/\s+/).length
      : (essay.content ? essay.content.trim().split(/\s+/).length : 0);
    return prisma.essay.update({
      where: { id: essayId },
      data: {
        ...(data.content !== undefined && { content: data.content }),
        ...(data.prompt !== undefined && { prompt: data.prompt }),
        ...(data.wordLimit !== undefined && { wordLimit: data.wordLimit }),
        wordCount,
        ...(data.content !== undefined && { version: essay.version + 1 }),
      },
    });
  },

  async getAiFeedback(essayId: string, requestUserId: string) {
    const essay = await prisma.essay.findUnique({
      where: { id: essayId },
      include: { application: { include: { student: true } } },
    });
    if (!essay) throw new NotFoundError('Essay not found');
    if (essay.application.student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    const feedback = await geminiService.generateEssayFeedback({
      prompt: essay.prompt,
      content: essay.content ?? '',
      wordLimit: essay.wordLimit ?? undefined,
    });
    await prisma.essay.update({
      where: { id: essayId },
      data: { aiFeedback: feedback },
    });
    return { feedback };
  },
};
