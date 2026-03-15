import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ForbiddenError } from '../../errors/AppError.js';
import type { Role } from '../../types/index.js';
import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination.js';
import type { PaginationQuery } from '../../types/index.js';

type DeadlineRound = { round: string; date: string };

export type SchoolCreateInput = {
  fullName: string;
  shortCode: string;
  university: string;
  location: string;
  programDuration: string;
  classSize: string;
  avgGMAT?: number;
  avgGPA?: number;
  avgWorkExp?: string;
  acceptanceRate?: string;
  tuition?: string;
  deadlines?: DeadlineRound[];
  teachingMethod?: string;
  recommendations?: string;
  interviewProcess?: string;
  keyStrengths?: string[];
  topRecruitingSectors?: string[];
  // Legacy + optional
  name?: string;
  shortName?: string;
  country: string;
  description?: string;
  logoUrl?: string;
  websiteUrl?: string;
  deadline?: Date;
  essayPrompts?: unknown;
};

export type SchoolUpdateInput = Partial<{
  fullName: string;
  shortCode: string;
  university: string;
  location: string;
  programDuration: string;
  classSize: string;
  avgGMAT: number;
  avgGPA: number;
  avgWorkExp: string;
  acceptanceRate: string;
  tuition: string;
  deadlines: DeadlineRound[];
  teachingMethod: string;
  recommendations: string;
  interviewProcess: string;
  keyStrengths: string[];
  topRecruitingSectors: string[];
  name: string;
  shortName: string;
  country: string;
  description: string;
  logoUrl: string;
  websiteUrl: string;
  deadline: Date;
  essayPrompts: unknown;
  isActive: boolean;
}>;

function toPrismaCreate(data: SchoolCreateInput) {
  const name = data.name ?? data.fullName;
  const shortName = data.shortName ?? data.shortCode;
  return {
    name,
    shortName,
    country: data.country,
    description: data.description,
    logoUrl: data.logoUrl,
    websiteUrl: data.websiteUrl,
    deadline: data.deadline,
    essayPrompts: data.essayPrompts as object | undefined,
    fullName: data.fullName,
    shortCode: data.shortCode,
    university: data.university,
    location: data.location,
    programDuration: data.programDuration,
    classSize: data.classSize,
    avgGMAT: data.avgGMAT,
    avgGPA: data.avgGPA,
    avgWorkExp: data.avgWorkExp,
    acceptanceRate: data.acceptanceRate,
    tuition: data.tuition,
    deadlines: data.deadlines as object | undefined,
    teachingMethod: data.teachingMethod,
    recommendations: data.recommendations,
    interviewProcess: data.interviewProcess,
    keyStrengths: data.keyStrengths ?? [],
    topRecruitingSectors: data.topRecruitingSectors ?? [],
  };
}

function toPrismaUpdate(data: SchoolUpdateInput) {
  const out: Record<string, unknown> = {};
  if (data.name !== undefined) out.name = data.name;
  if (data.shortName !== undefined) out.shortName = data.shortName;
  if (data.country !== undefined) out.country = data.country;
  if (data.description !== undefined) out.description = data.description;
  if (data.logoUrl !== undefined) out.logoUrl = data.logoUrl;
  if (data.websiteUrl !== undefined) out.websiteUrl = data.websiteUrl;
  if (data.deadline !== undefined) out.deadline = data.deadline;
  if (data.essayPrompts !== undefined) out.essayPrompts = data.essayPrompts as object;
  if (data.isActive !== undefined) out.isActive = data.isActive;
  if (data.fullName !== undefined) out.fullName = data.fullName;
  if (data.shortCode !== undefined) out.shortCode = data.shortCode;
  if (data.university !== undefined) out.university = data.university;
  if (data.location !== undefined) out.location = data.location;
  if (data.programDuration !== undefined) out.programDuration = data.programDuration;
  if (data.classSize !== undefined) out.classSize = data.classSize;
  if (data.avgGMAT !== undefined) out.avgGMAT = data.avgGMAT;
  if (data.avgGPA !== undefined) out.avgGPA = data.avgGPA;
  if (data.avgWorkExp !== undefined) out.avgWorkExp = data.avgWorkExp;
  if (data.acceptanceRate !== undefined) out.acceptanceRate = data.acceptanceRate;
  if (data.tuition !== undefined) out.tuition = data.tuition;
  if (data.deadlines !== undefined) out.deadlines = data.deadlines as object;
  if (data.teachingMethod !== undefined) out.teachingMethod = data.teachingMethod;
  if (data.recommendations !== undefined) out.recommendations = data.recommendations;
  if (data.interviewProcess !== undefined) out.interviewProcess = data.interviewProcess;
  if (data.keyStrengths !== undefined) out.keyStrengths = data.keyStrengths;
  if (data.topRecruitingSectors !== undefined) out.topRecruitingSectors = data.topRecruitingSectors;
  return out;
}

export const schoolService = {
  async create(data: SchoolCreateInput) {
    return prisma.school.create({
      data: toPrismaCreate(data) as Parameters<typeof prisma.school.create>[0]['data'],
    });
  },

  async getById(schoolId: string, _requestRole: Role) {
    const school = await prisma.school.findUnique({
      where: { id: schoolId },
    });
    if (!school) throw new NotFoundError('School not found');
    return school;
  },

  async getByShortCode(shortCode: string, _requestRole: Role) {
    const school = await prisma.school.findFirst({
      where: { shortCode },
    });
    if (!school) throw new NotFoundError('School not found');
    return school;
  },

  async list(query: PaginationQuery, activeOnly?: boolean) {
    const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(query);
    const where = activeOnly ? { isActive: true } : {};
    const orderByKey = ['createdAt', 'updatedAt', 'name', 'fullName', 'shortCode', 'avgGMAT', 'avgGPA'].includes(sortBy)
      ? sortBy
      : 'createdAt';
    const [items, total] = await Promise.all([
      prisma.school.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [orderByKey]: sortOrder },
      }),
      prisma.school.count({ where }),
    ]);
    const meta = buildPaginationMeta(total, page, limit);
    return { data: items, pagination: { page, limit, ...meta } };
  },

  async update(schoolId: string, requestRole: Role, data: SchoolUpdateInput) {
    if (requestRole !== 'ADMIN') {
      throw new ForbiddenError('Only admin can update schools');
    }
    const school = await prisma.school.findUnique({ where: { id: schoolId } });
    if (!school) throw new NotFoundError('School not found');
    const updateData = toPrismaUpdate(data);
    if (Object.keys(updateData).length === 0) return school;
    return prisma.school.update({
      where: { id: schoolId },
      data: updateData as Parameters<typeof prisma.school.update>[0]['data'],
    });
  },

  async delete(schoolId: string, requestRole: Role) {
    if (requestRole !== 'ADMIN') {
      throw new ForbiddenError('Only admin can delete schools');
    }
    const school = await prisma.school.findUnique({ where: { id: schoolId } });
    if (!school) throw new NotFoundError('School not found');
    await prisma.school.delete({ where: { id: schoolId } });
    return { deleted: true };
  },
};
