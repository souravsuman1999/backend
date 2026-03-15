/**
 * Default schools seed: insert HBS, Wharton, INSEAD if not exists (by shortCode).
 * Run on server start. Do not duplicate if exists.
 */

import { prisma } from '../lib/prisma.js';

type DeadlineRound = { round: string; date: string };

const DEFAULT_SCHOOLS: Array<{
  fullName: string;
  shortCode: string;
  university: string;
  location: string;
  country: string;
  programDuration: string;
  classSize: string;
  avgGMAT: number;
  avgGPA: number | null;
  avgWorkExp: string;
  acceptanceRate: string;
  tuition: string;
  deadlines: DeadlineRound[];
  teachingMethod: string;
  recommendations: string;
  interviewProcess: string;
  keyStrengths: string[];
  topRecruitingSectors: string[];
}> = [
  {
    fullName: 'Harvard Business School',
    shortCode: 'HBS',
    country: 'USA',
    university: 'Harvard University',
    location: 'Boston, MA, USA',
    programDuration: '2 years (Full-time MBA)',
    classSize: '~930 students',
    avgGMAT: 740,
    avgGPA: 3.7,
    avgWorkExp: '5 years',
    acceptanceRate: '~11%',
    tuition: '~$76,000',
    deadlines: [
      { round: 'R1', date: '2025-09-03' },
      { round: 'R2', date: '2026-01-05' },
    ] as DeadlineRound[],
    teachingMethod: 'Case method (100%)',
    recommendations: '2 required (professional)',
    interviewProcess:
      'By invitation only; post-interview reflection essay required',
    keyStrengths: [
      'General management',
      'entrepreneurship',
      'leadership',
      'case method pedagogy',
      'brand prestige',
      'alumni network',
    ],
    topRecruitingSectors: [
      'Consulting (25%)',
      'Technology (22%)',
      'PE/VC (17%)',
      'Financial Services (15%)',
    ],
  },
  {
    fullName: 'The Wharton School, University of Pennsylvania',
    country: 'USA',
    shortCode: 'Wharton',
    university: 'University of Pennsylvania',
    location: 'Philadelphia, PA, USA',
    programDuration: '2 years (Full-time MBA)',
    classSize: '~900 students',
    avgGMAT: 733,
    avgGPA: 3.6,
    avgWorkExp: '5 years',
    acceptanceRate: '~15%',
    tuition: '~$84,000',
    deadlines: [
      { round: 'R1', date: '2025-09-03' },
      { round: 'R2', date: '2026-01-07' },
    ] as DeadlineRound[],
    teachingMethod: 'Lecture, case, team-based learning (blended)',
    recommendations: '1 required (professional)',
    interviewProcess: 'Team-based discussion (TBD); by invitation',
    keyStrengths: [
      'Finance',
      'analytics',
      'entrepreneurship',
      'healthcare',
      'real estate',
      'Lauder dual-degree',
      'largest alumni network among M7',
    ],
    topRecruitingSectors: [
      'Consulting (27%)',
      'Financial Services (24%)',
      'Technology (20%)',
      'Healthcare (7%)',
    ],
  },
  {
    fullName: 'INSEAD',
    country: 'France & Singapore',
    shortCode: 'INSEAD',
    university: 'Independent',
    location: 'Fontainebleau, France & Singapore',
    programDuration: '10 months (accelerated full-time MBA)',
    classSize: '~1,000 students',
    avgGMAT: 730,
    avgGPA: null,
    avgWorkExp: '6 years',
    acceptanceRate: '~32%',
    tuition: '~EUR 99,000',
    deadlines: [
      { round: 'Jan R1', date: '2025-02-01' },
      { round: 'Jan R2', date: '2025-04-01' },
      { round: 'Jan R3', date: '2025-06-01' },
      { round: 'Jan R4', date: '2025-08-01' },
      { round: 'Aug R1', date: '2025-09-01' },
      { round: 'Aug R2', date: '2025-11-01' },
      { round: 'Aug R3', date: '2026-01-01' },
      { round: 'Aug R4', date: '2026-03-01' },
    ] as DeadlineRound[],
    teachingMethod: 'Case method, group work, experiential learning',
    recommendations: '2 required (professional)',
    interviewProcess: 'Alumni interview + Video interview',
    keyStrengths: [
      'International diversity',
      'dual campus',
      'consulting focus',
      'global alumni network',
      '10 month program',
      'second language requirement',
    ],
    topRecruitingSectors: [
      'Consulting (35%)',
      'Technology (20%)',
      'Finance (15%)',
      'Industry (10%)',
    ],
  },
];

export async function seedDefaultSchools(): Promise<void> {
  for (const school of DEFAULT_SCHOOLS) {
    const existing = await prisma.school.findFirst({
      where: { shortCode: school.shortCode },
    });
    if (existing) continue;

    await prisma.school.create({
      data: {
        name: school.fullName,
        shortName: school.shortCode,
        country: school.country,
        fullName: school.fullName,
        shortCode: school.shortCode,
        university: school.university,
        location: school.location,
        programDuration: school.programDuration,
        classSize: school.classSize,
        avgGMAT: school.avgGMAT,
        avgGPA: school.avgGPA ?? undefined,
        avgWorkExp: school.avgWorkExp,
        acceptanceRate: school.acceptanceRate,
        tuition: school.tuition,
        deadlines: school.deadlines as object,
        teachingMethod: school.teachingMethod,
        recommendations: school.recommendations,
        interviewProcess: school.interviewProcess,
        keyStrengths: school.keyStrengths,
        topRecruitingSectors: school.topRecruitingSectors,
      },
    });
  }
}
