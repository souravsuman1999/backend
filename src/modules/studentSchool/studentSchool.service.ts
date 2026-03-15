import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ConflictError } from '../../errors/AppError.js';

export const studentSchoolService = {
  /**
   * Student selects a school: create StudentSchool and ApplicationWorkspace.
   */
  async select(requestUserId: string, schoolId: string) {
    const student = await prisma.student.findUnique({
      where: { userId: requestUserId },
    });
    if (!student) throw new NotFoundError('Student profile not found');
    const studentId = student.id;
    const school = await prisma.school.findUnique({
      where: { id: schoolId },
    });
    if (!school) throw new NotFoundError('School not found');

    const existing = await prisma.studentSchool.findUnique({
      where: {
        studentId_schoolId: { studentId, schoolId },
      },
    });
    if (existing) {
      throw new ConflictError('You have already selected this school');
    }

    const studentSchool = await prisma.studentSchool.create({
      data: { studentId, schoolId },
      include: { school: true },
    });

    const workspace = await prisma.applicationWorkspace.create({
      data: { studentSchoolId: studentSchool.id },
    });

    return {
      studentSchool: {
        ...studentSchool,
        workspace,
      },
    };
  },

  async list(requestUserId: string, _requestRole: string) {
    const student = await prisma.student.findUnique({
      where: { userId: requestUserId },
    });
    if (!student) throw new NotFoundError('Student profile not found');

    const items = await prisma.studentSchool.findMany({
      where: { studentId: student.id },
      include: {
        school: true,
        workspace: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return { data: items };
  },

  /** Get one StudentSchool (workspace) by id for the current student */
  async getById(requestUserId: string, studentSchoolId: string) {
    const student = await prisma.student.findUnique({
      where: { userId: requestUserId },
    });
    if (!student) throw new NotFoundError('Student profile not found');

    const item = await prisma.studentSchool.findFirst({
      where: { id: studentSchoolId, studentId: student.id },
      include: {
        school: true,
        workspace: true,
      },
    });
    if (!item) throw new NotFoundError('Workspace not found');
    return item;
  },
};
