import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ForbiddenError } from '../../errors/AppError.js';
import type { Role } from '../../types/index.js';

export const workspaceService = {
  async getByStudentSchoolId(
    studentSchoolId: string,
    requestUserId: string,
    requestRole: Role
  ) {
    const studentSchool = await prisma.studentSchool.findUnique({
      where: { id: studentSchoolId },
      include: {
        workspace: true,
        school: true,
        student: { select: { userId: true, consultantId: true } },
      },
    });
    if (!studentSchool) throw new NotFoundError('Student school not found');
    if (!studentSchool.workspace) throw new NotFoundError('Workspace not found');

    if (requestRole === 'STUDENT') {
      if (studentSchool.student.userId !== requestUserId) {
        throw new ForbiddenError('Access denied');
      }
    } else if (requestRole === 'CONSULTANT') {
      const consultant = await prisma.consultant.findUnique({
        where: { userId: requestUserId },
      });
      if (!consultant || studentSchool.student.consultantId !== consultant.id) {
        throw new ForbiddenError('Access denied');
      }
    } else {
      throw new ForbiddenError('Access denied');
    }

    return studentSchool.workspace;
  },

  async getById(workspaceId: string, requestUserId: string, requestRole: Role) {
    const workspace = await prisma.applicationWorkspace.findUnique({
      where: { id: workspaceId },
      include: {
        studentSchool: {
          include: { school: true, student: { select: { userId: true, consultantId: true } } },
        },
      },
    });
    if (!workspace) throw new NotFoundError('Workspace not found');

    if (requestRole === 'STUDENT') {
      if (workspace.studentSchool.student.userId !== requestUserId) {
        throw new ForbiddenError('Access denied');
      }
    } else if (requestRole === 'CONSULTANT') {
      const consultant = await prisma.consultant.findUnique({
        where: { userId: requestUserId },
      });
      if (!consultant || workspace.studentSchool.student.consultantId !== consultant.id) {
        throw new ForbiddenError('Access denied');
      }
    } else {
      throw new ForbiddenError('Access denied');
    }

    return workspace;
  },

  async update(
    workspaceId: string,
    requestUserId: string,
    requestRole: Role,
    data: {
      essayStatus?: string;
      resumeStatus?: string;
      lorStatus?: string;
      interviewStatus?: string;
      finalStatus?: string;
    }
  ) {
    if (requestRole !== 'STUDENT') {
      throw new ForbiddenError('Only student can update workspace');
    }
    const workspace = await prisma.applicationWorkspace.findUnique({
      where: { id: workspaceId },
      include: {
        studentSchool: { include: { student: { select: { userId: true } } } },
      },
    });
    if (!workspace) throw new NotFoundError('Workspace not found');
    if (workspace.studentSchool.student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }

    return prisma.applicationWorkspace.update({
      where: { id: workspaceId },
      data: {
        ...(data.essayStatus !== undefined && { essayStatus: data.essayStatus }),
        ...(data.resumeStatus !== undefined && { resumeStatus: data.resumeStatus }),
        ...(data.lorStatus !== undefined && { lorStatus: data.lorStatus }),
        ...(data.interviewStatus !== undefined && { interviewStatus: data.interviewStatus }),
        ...(data.finalStatus !== undefined && { finalStatus: data.finalStatus }),
      },
    });
  },
};
