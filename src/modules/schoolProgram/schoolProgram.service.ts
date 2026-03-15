import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ForbiddenError } from '../../errors/AppError.js';
import type { Role } from '../../types/index.js';
import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination.js';
import type { PaginationQuery } from '../../types/index.js';

type SchoolProgramCreate = {
  name: string;
  country?: string;
  city?: string;
  ranking?: number;
  website?: string;
  programName?: string;
  duration?: string;
  intake?: string;
  deadline?: Date;
  gmatRequired?: boolean;
  minGmat?: number;
  greAccepted?: boolean;
  ieltsRequired?: boolean;
  minIelts?: number;
  toeflRequired?: boolean;
  workRequired?: boolean;
  minExperience?: number;
  resumeRequired?: boolean;
  lorRequired?: boolean;
  lorCount?: number;
  transcriptRequired?: boolean;
  interviewRequired?: boolean;
  applicationFee?: number;
};

type SchoolProgramUpdate = Partial<SchoolProgramCreate>;

export const schoolProgramService = {
  async create(data: SchoolProgramCreate, requestRole: Role) {
    if (requestRole !== 'ADMIN') {
      throw new ForbiddenError('Only admin can create school programs');
    }
    return prisma.schoolProgram.create({
      data: {
        name: data.name,
        country: data.country,
        city: data.city,
        ranking: data.ranking,
        website: data.website,
        programName: data.programName,
        duration: data.duration,
        intake: data.intake,
        deadline: data.deadline,
        gmatRequired: data.gmatRequired ?? false,
        minGmat: data.minGmat,
        greAccepted: data.greAccepted ?? false,
        ieltsRequired: data.ieltsRequired ?? false,
        minIelts: data.minIelts,
        toeflRequired: data.toeflRequired ?? false,
        workRequired: data.workRequired ?? false,
        minExperience: data.minExperience,
        resumeRequired: data.resumeRequired ?? false,
        lorRequired: data.lorRequired ?? false,
        lorCount: data.lorCount,
        transcriptRequired: data.transcriptRequired ?? false,
        interviewRequired: data.interviewRequired ?? false,
        applicationFee: data.applicationFee,
      },
    });
  },

  async getById(schoolProgramId: string, _requestRole: Role) {
    const school = await prisma.schoolProgram.findUnique({
      where: { id: schoolProgramId },
      include: { essays: true },
    });
    if (!school) throw new NotFoundError('School program not found');
    return school;
  },

  async list(query: PaginationQuery) {
    const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(query);
    const [items, total] = await Promise.all([
      prisma.schoolProgram.findMany({
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: { essays: { select: { id: true, title: true } } },
      }),
      prisma.schoolProgram.count(),
    ]);
    const meta = buildPaginationMeta(total, page, limit);
    return { data: items, pagination: { page, limit, ...meta } };
  },

  async update(schoolProgramId: string, requestRole: Role, data: SchoolProgramUpdate) {
    if (requestRole !== 'ADMIN') {
      throw new ForbiddenError('Only admin can update school programs');
    }
    const existing = await prisma.schoolProgram.findUnique({
      where: { id: schoolProgramId },
    });
    if (!existing) throw new NotFoundError('School program not found');
    return prisma.schoolProgram.update({
      where: { id: schoolProgramId },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.country !== undefined && { country: data.country }),
        ...(data.city !== undefined && { city: data.city }),
        ...(data.ranking !== undefined && { ranking: data.ranking }),
        ...(data.website !== undefined && { website: data.website }),
        ...(data.programName !== undefined && { programName: data.programName }),
        ...(data.duration !== undefined && { duration: data.duration }),
        ...(data.intake !== undefined && { intake: data.intake }),
        ...(data.deadline !== undefined && { deadline: data.deadline }),
        ...(data.gmatRequired !== undefined && { gmatRequired: data.gmatRequired }),
        ...(data.minGmat !== undefined && { minGmat: data.minGmat }),
        ...(data.greAccepted !== undefined && { greAccepted: data.greAccepted }),
        ...(data.ieltsRequired !== undefined && { ieltsRequired: data.ieltsRequired }),
        ...(data.minIelts !== undefined && { minIelts: data.minIelts }),
        ...(data.toeflRequired !== undefined && { toeflRequired: data.toeflRequired }),
        ...(data.workRequired !== undefined && { workRequired: data.workRequired }),
        ...(data.minExperience !== undefined && { minExperience: data.minExperience }),
        ...(data.resumeRequired !== undefined && { resumeRequired: data.resumeRequired }),
        ...(data.lorRequired !== undefined && { lorRequired: data.lorRequired }),
        ...(data.lorCount !== undefined && { lorCount: data.lorCount }),
        ...(data.transcriptRequired !== undefined && { transcriptRequired: data.transcriptRequired }),
        ...(data.interviewRequired !== undefined && { interviewRequired: data.interviewRequired }),
        ...(data.applicationFee !== undefined && { applicationFee: data.applicationFee }),
      },
    });
  },

  async addEssay(
    schoolProgramId: string,
    requestRole: Role,
    data: { title: string; question: string; wordLimit?: number }
  ) {
    if (requestRole !== 'ADMIN') {
      throw new ForbiddenError('Only admin can add essays to school programs');
    }
    const school = await prisma.schoolProgram.findUnique({
      where: { id: schoolProgramId },
    });
    if (!school) throw new NotFoundError('School program not found');
    return prisma.schoolEssay.create({
      data: {
        schoolId: schoolProgramId,
        title: data.title,
        question: data.question,
        wordLimit: data.wordLimit,
      },
    });
  },
};
