import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ForbiddenError } from '../../errors/AppError.js';
import type { Role } from '../../types/index.js';
import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination.js';
import type { PaginationQuery } from '../../types/index.js';

export type ApplicationStatus = 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'INTERVIEW_SCHEDULED' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';

export const applicationService = {
  async create(
    studentId: string,
    requestUserId: string,
    data: { schoolId: string; intakeYear: number; intakeRound?: number; consultantId?: string }
  ) {
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundError('Student not found');
    if (student.userId !== requestUserId) {
      throw new ForbiddenError('Can only create applications for yourself');
    }
    return prisma.application.create({
      data: {
        studentId,
        schoolId: data.schoolId,
        intakeYear: data.intakeYear,
        intakeRound: data.intakeRound,
        consultantId: data.consultantId,
      },
      include: { school: true },
    });
  },

  async getById(applicationId: string, requestUserId: string, requestRole: Role) {
    const app = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        student: { include: { user: { select: { email: true } } } },
        school: true,
        consultant: { select: { id: true, firstName: true, lastName: true } },
        essays: true,
        interviewSession: true,
      },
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
    return app;
  },

  async listByStudent(
    studentId: string,
    requestUserId: string,
    requestRole: Role,
    query: PaginationQuery
  ) {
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
      prisma.application.findMany({
        where: { studentId },
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: { school: true, consultant: { select: { firstName: true, lastName: true } } },
      }),
      prisma.application.count({ where: { studentId } }),
    ]);
    const meta = buildPaginationMeta(total, page, limit);
    return { data: items, pagination: { page, limit, ...meta } };
  },

  async listMyApplications(requestUserId: string, query: PaginationQuery) {
    const student = await prisma.student.findUnique({ where: { userId: requestUserId } });
    if (!student) throw new NotFoundError('Student profile not found');
    return this.listByStudent(student.id, requestUserId, 'STUDENT', query);
  },

  async updateStatus(
    applicationId: string,
    requestRole: Role,
    status: ApplicationStatus,
    submittedAt?: Date
  ) {
    if (requestRole !== 'ADMIN' && requestRole !== 'CONSULTANT') {
      throw new ForbiddenError('Only admin or consultant can update application status');
    }
    const app = await prisma.application.findUnique({ where: { id: applicationId } });
    if (!app) throw new NotFoundError('Application not found');
    return prisma.application.update({
      where: { id: applicationId },
      data: { status, ...(submittedAt && { submittedAt }) },
      include: { school: true, student: { select: { firstName: true, lastName: true } } },
    });
  },

  async update(
    applicationId: string,
    requestUserId: string,
    requestRole: Role,
    data: Partial<{ notes: string; metadata: object; consultantId: string }>
  ) {
    const app = await prisma.application.findUnique({ where: { id: applicationId } });
    if (!app) throw new NotFoundError('Application not found');
    if (requestRole === 'STUDENT' && app.studentId) {
      const student = await prisma.student.findUnique({ where: { id: app.studentId } });
      if (student?.userId !== requestUserId) throw new ForbiddenError('Access denied');
    }
    if (requestRole === 'CONSULTANT' && app.consultantId) {
      const consultant = await prisma.consultant.findUnique({ where: { userId: requestUserId } });
      if (consultant?.id !== app.consultantId) throw new ForbiddenError('Access denied');
    }
    return prisma.application.update({
      where: { id: applicationId },
      data: {
        ...(data.notes !== undefined && { notes: data.notes }),
        ...(data.metadata !== undefined && { metadata: data.metadata as object }),
        ...(data.consultantId !== undefined && requestRole === 'ADMIN' && { consultantId: data.consultantId }),
      },
      include: { school: true },
    });
  },
};
