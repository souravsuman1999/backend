import { prisma } from '../../lib/prisma.js';

export type CreateProfileEvaluationInput = {
  reportName: string;
  profileInput: object;
  report: object;
};

export async function create(userId: string, data: CreateProfileEvaluationInput) {
  return prisma.profileEvaluation.create({
    data: {
      userId,
      reportName: data.reportName,
      profileInput: data.profileInput as object,
      report: data.report as object,
    },
  });
}

export async function listMy(userId: string, limit = 50) {
  return prisma.profileEvaluation.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

export async function getById(id: string, requestUserId: string) {
  const row = await prisma.profileEvaluation.findUnique({
    where: { id },
  });
  if (!row || row.userId !== requestUserId) return null;
  return row;
}
