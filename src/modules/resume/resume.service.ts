import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ForbiddenError } from '../../errors/AppError.js';
import type { Role } from '../../types/index.js';

export const resumeService = {
  async create(
    studentId: string,
    requestUserId: string,
    data: { title?: string; fileUrl: string; fileKey?: string; fileName?: string; fileSize?: number; isPrimary?: boolean }
  ) {
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundError('Student not found');
    if (student.userId !== requestUserId) {
      throw new ForbiddenError('Can only add resumes for yourself');
    }
    if (data.isPrimary) {
      await prisma.resume.updateMany({
        where: { studentId },
        data: { isPrimary: false },
      });
    }
    return prisma.resume.create({
      data: {
        studentId,
        title: data.title ?? 'Resume',
        fileUrl: data.fileUrl,
        fileKey: data.fileKey,
        fileName: data.fileName,
        fileSize: data.fileSize,
        isPrimary: data.isPrimary ?? false,
      },
    });
  },

  async getById(resumeId: string, requestUserId: string, requestRole: Role) {
    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
      include: { student: true },
    });
    if (!resume) throw new NotFoundError('Resume not found');
    if (requestRole === 'STUDENT' && resume.student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    if (requestRole === 'CONSULTANT') {
      const consultant = await prisma.consultant.findUnique({ where: { userId: requestUserId } });
      if (!consultant || resume.student.consultantId !== consultant.id) {
        throw new ForbiddenError('Access denied');
      }
    }
    return resume;
  },

  async listByStudent(studentId: string, requestUserId: string, requestRole: Role) {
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
    return prisma.resume.findMany({
      where: { studentId },
      orderBy: [{ isPrimary: 'desc' }, { createdAt: 'desc' }],
    });
  },

  async setPrimary(resumeId: string, studentId: string, requestUserId: string) {
    const resume = await prisma.resume.findUnique({ where: { id: resumeId } });
    if (!resume) throw new NotFoundError('Resume not found');
    if (resume.studentId !== studentId) throw new ForbiddenError('Access denied');
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student || student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    await prisma.resume.updateMany({
      where: { studentId },
      data: { isPrimary: false },
    });
    return prisma.resume.update({
      where: { id: resumeId },
      data: { isPrimary: true },
    });
  },

  async delete(resumeId: string, requestUserId: string) {
    const resume = await prisma.resume.findUnique({ where: { id: resumeId }, include: { student: true } });
    if (!resume) throw new NotFoundError('Resume not found');
    if (resume.student.userId !== requestUserId) {
      throw new ForbiddenError('Access denied');
    }
    await prisma.resume.delete({ where: { id: resumeId } });
    return { deleted: true };
  },
};
