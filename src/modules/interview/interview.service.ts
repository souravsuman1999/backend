import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ForbiddenError } from '../../errors/AppError.js';
import { geminiService } from '../../services/ai/index.js';
import type { Role } from '../../types/index.js';

export const interviewService = {
  async getByApplication(applicationId: string, requestUserId: string, requestRole: Role) {
    const interview = await prisma.interviewSession.findUnique({
      where: { applicationId },
      include: {
        student: true,
        application: {
          include: {
            student: true,
            school: true,
            essays: { select: { prompt: true, content: true } },
          },
        },
      },
    });
    if (!interview) throw new NotFoundError('Interview not found');
    if (requestRole === 'STUDENT' && interview.student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    if (requestRole === 'CONSULTANT' && interview.application.consultantId) {
      const consultant = await prisma.consultant.findUnique({ where: { userId: requestUserId } });
      if (!consultant || interview.application.consultantId !== consultant.id) {
        throw new ForbiddenError('Access denied');
      }
    }
    return interview;
  },

  async createOrUpdate(
    applicationId: string,
    requestUserId: string,
    data: {
      scheduledAt?: Date;
      type?: string;
      preparationNotes?: string;
      feedback?: string;
    }
  ) {
    const app = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { student: true },
    });
    if (!app) throw new NotFoundError('Application not found');
    if (app.student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    const existing = await prisma.interviewSession.findUnique({ where: { applicationId } });
    if (existing) {
      return prisma.interviewSession.update({
        where: { applicationId },
        data: {
          ...(data.scheduledAt !== undefined && { scheduledAt: data.scheduledAt }),
          ...(data.type !== undefined && { type: data.type }),
          ...(data.preparationNotes !== undefined && { preparationNotes: data.preparationNotes }),
          ...(data.feedback !== undefined && { feedback: data.feedback }),
        },
        include: { application: { include: { school: true } } },
      });
    }
    return prisma.interviewSession.create({
      data: {
        applicationId,
        studentId: app.studentId,
        scheduledAt: data.scheduledAt,
        type: data.type,
        preparationNotes: data.preparationNotes,
        feedback: data.feedback,
      },
      include: { application: { include: { school: true } } },
    });
  },

  async generateAiPrep(applicationId: string, requestUserId: string) {
    const app = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        student: true,
        school: true,
        essays: true,
      },
    });
    if (!app) throw new NotFoundError('Application not found');
    if (app.student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    const summary = [
      `School: ${app.school.name}`,
      `Intake: ${app.intakeYear}`,
      app.notes ? `Notes: ${app.notes}` : '',
    ].filter(Boolean).join('\n');
    const essayThemes = app.essays
      .filter((e: { content: string | null }) => e.content)
      .map((e: { content: string | null }) => (e.content!.length > 200 ? e.content!.slice(0, 200) + '...' : e.content!));
    const aiPrepSummary = await geminiService.generateInterviewPrep({
      schoolName: app.school.name,
      applicationSummary: summary,
      essayThemes,
    });
    await prisma.interviewSession.upsert({
      where: { applicationId },
      create: {
        applicationId,
        studentId: app.studentId,
        aiPrepSummary,
      },
      update: { aiPrepSummary },
    });
    return { aiPrepSummary };
  },

  async updateFeedback(applicationId: string, requestUserId: string, requestRole: Role, feedback: string) {
    const interview = await prisma.interviewSession.findUnique({
      where: { applicationId },
      include: { application: true },
    });
    if (!interview) throw new NotFoundError('Interview not found');
    if (requestRole === 'CONSULTANT' && interview.application.consultantId) {
      const consultant = await prisma.consultant.findUnique({ where: { userId: requestUserId } });
      if (!consultant || interview.application.consultantId !== consultant.id) {
        throw new ForbiddenError('Access denied');
      }
    } else if (requestRole !== 'ADMIN') {
      throw new ForbiddenError('Only consultant or admin can add feedback');
    }
    return prisma.interviewSession.update({
      where: { applicationId },
      data: { feedback },
      include: { application: { include: { school: true } } },
    });
  },
};
