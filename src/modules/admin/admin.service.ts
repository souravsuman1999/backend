import bcrypt from 'bcryptjs';
import { prisma } from '../../lib/prisma.js';
import { ConflictError, NotFoundError } from '../../errors/AppError.js';
import type { Role, PaginationQuery } from '../../types/index.js';
import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination.js';

const SALT_ROUNDS = 10;

export interface CreateUserInput {
  email: string;
  password: string;
  role: Role;
  firstName: string;
  lastName: string;
  phone?: string;
  bio?: string;
  expertise?: string[];
}

export interface UpdateUserInput {
  email?: string;
  role?: Role;
  isActive?: boolean;
}

export const adminService = {
  async listUsers(query: PaginationQuery & { role?: Role; search?: string }) {
    const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(query);

    const where: Record<string, unknown> = {};

    if (query.role) {
      where.role = query.role;
    }

    if (query.search) {
      const search = query.search;
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { student: { firstName: { contains: search, mode: 'insensitive' } } },
        { student: { lastName: { contains: search, mode: 'insensitive' } } },
        { consultant: { firstName: { contains: search, mode: 'insensitive' } } },
        { consultant: { lastName: { contains: search, mode: 'insensitive' } } },
        { admin: { firstName: { contains: search, mode: 'insensitive' } } },
        { admin: { lastName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          student: true,
          consultant: true,
          admin: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    const meta = buildPaginationMeta(total, page, limit);
    return { data: items, pagination: { page, limit, ...meta } };
  },

  async createUser(input: CreateUserInput) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new ConflictError('Email already registered');
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

    const baseData = {
      email: input.email,
      passwordHash,
      role: input.role,
      isActive: true,
    } as const;

    const nested: Record<string, unknown> = {};

    if (input.role === 'STUDENT') {
      nested.student = {
        create: {
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone,
        },
      };
    } else if (input.role === 'CONSULTANT') {
      nested.consultant = {
        create: {
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone,
          bio: input.bio,
          expertise: input.expertise ?? [],
        },
      };
    } else if (input.role === 'ADMIN') {
      nested.admin = {
        create: {
          firstName: input.firstName,
          lastName: input.lastName,
        },
      };
    }

    const user = await prisma.user.create({
      data: {
        ...baseData,
        ...nested,
      },
      include: {
        student: true,
        consultant: true,
        admin: true,
      },
    });

    return user;
  },

  async updateUser(userId: string, input: UpdateUserInput) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundError('User not found');
    }

    const data: Record<string, unknown> = {};

    if (input.email !== undefined && input.email !== user.email) {
      const existing = await prisma.user.findUnique({ where: { email: input.email } });
      if (existing && existing.id !== userId) {
        throw new ConflictError('Email already in use');
      }
      data.email = input.email;
    }

    if (input.role !== undefined) {
      data.role = input.role;
    }

    if (input.isActive !== undefined) {
      data.isActive = input.isActive;
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data,
      include: {
        student: true,
        consultant: true,
        admin: true,
      },
    });

    return updated;
  },

  async deactivateUser(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundError('User not found');
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { isActive: false },
      include: {
        student: true,
        consultant: true,
        admin: true,
      },
    });

    await prisma.refreshToken.deleteMany({ where: { userId } });

    return updated;
  },
};

