import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../lib/prisma.js';
import { config } from '../../config/index.js';
import { UnauthorizedError, ConflictError, NotFoundError } from '../../errors/AppError.js';
import type { Role } from '../../types/index.js';

const SALT_ROUNDS = 10;

export interface RegisterStudentInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface RegisterConsultantInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  bio?: string;
  expertise?: string[];
}

export interface SignupInput {
  email: string;
  password: string;
  name: string;
  role: 'student' | 'consultant';
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  user: { id: string; email: string; role: Role; firstName: string; lastName: string };
  accessToken: string;
  token?: string; // alias for frontend compatibility
  expiresIn: string;
  refreshToken?: string;
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: 'User', lastName: '' };
  if (parts.length === 1) return { firstName: parts[0]!, lastName: parts[0]! };
  const firstName = parts[0]!;
  const lastName = parts.slice(1).join(' ');
  return { firstName, lastName };
}

export const authService = {
  async signup(input: SignupInput): Promise<AuthResult> {
    const { firstName, lastName } = splitName(input.name);
    if (input.role === 'consultant') {
      return this.registerConsultant({
        email: input.email,
        password: input.password,
        firstName,
        lastName,
      });
    }
    return this.registerStudent({
      email: input.email,
      password: input.password,
      firstName,
      lastName,
    });
  },

  async registerStudent(input: RegisterStudentInput): Promise<AuthResult> {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new ConflictError('Email already registered');
    }
    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
        role: 'STUDENT',
        student: {
          create: {
            firstName: input.firstName,
            lastName: input.lastName,
            phone: input.phone,
          },
        },
      },
      include: { student: true },
    });
    const student = user.student!;
    const tokens = this.generateTokens(user.id, user.email, user.role);
    await this.saveRefreshToken(user.id, tokens.refreshToken!);
    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: student.firstName,
        lastName: student.lastName,
      },
      accessToken: tokens.accessToken,
      token: tokens.accessToken,
      expiresIn: config.jwt.expiresIn,
      refreshToken: tokens.refreshToken,
    };
  },

  async registerConsultant(input: RegisterConsultantInput): Promise<AuthResult> {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new ConflictError('Email already registered');
    }
    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
        role: 'CONSULTANT',
        consultant: {
          create: {
            firstName: input.firstName,
            lastName: input.lastName,
            phone: input.phone,
            bio: input.bio,
            expertise: input.expertise ?? [],
          },
        },
      },
      include: { consultant: true },
    });
    const consultant = user.consultant!;
    const tokens = this.generateTokens(user.id, user.email, user.role);
    await this.saveRefreshToken(user.id, tokens.refreshToken!);
    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: consultant.firstName,
        lastName: consultant.lastName,
      },
      accessToken: tokens.accessToken,
      token: tokens.accessToken,
      expiresIn: config.jwt.expiresIn,
      refreshToken: tokens.refreshToken,
    };
  },

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: { student: true, consultant: true, admin: true },
    });
    if (!user || !user.isActive) {
      throw new UnauthorizedError('Invalid email or password');
    }
    const valid = await bcrypt.compare(input.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Invalid email or password');
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });
    const profile = user.student ?? user.consultant ?? user.admin!;
    const tokens = this.generateTokens(user.id, user.email, user.role);
    await this.saveRefreshToken(user.id, tokens.refreshToken!);
    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: profile.firstName,
        lastName: profile.lastName,
      },
      accessToken: tokens.accessToken,
      token: tokens.accessToken,
      expiresIn: config.jwt.expiresIn,
      refreshToken: tokens.refreshToken,
    };
  },

  async refreshToken(token: string): Promise<{ accessToken: string; expiresIn: string }> {
    const stored = await prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true },
    });
    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }
    const tokens = this.generateTokens(stored.user.id, stored.user.email, stored.user.role);
    await prisma.refreshToken.delete({ where: { id: stored.id } });
    await this.saveRefreshToken(stored.user.id, tokens.refreshToken!);
    return { accessToken: tokens.accessToken, expiresIn: config.jwt.expiresIn };
  },

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        emailVerified: true,
        lastLoginAt: true,
        createdAt: true,
        student: { select: { id: true, firstName: true, lastName: true, phone: true, avatarUrl: true, profile: true } },
        consultant: { select: { id: true, firstName: true, lastName: true, phone: true, avatarUrl: true, bio: true, expertise: true } },
        admin: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    if (!user) {
      throw new NotFoundError('User not found');
    }
    const profile = user.student ?? user.consultant ?? user.admin;
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      profile,
    };
  },

  generateTokens(userId: string, email: string, role: Role) {
    const accessToken = jwt.sign(
      { sub: userId, email, role, type: 'access' },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn } as jwt.SignOptions
    );
    const refreshToken = jwt.sign(
      { sub: userId, type: 'refresh' },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshExpiresIn } as jwt.SignOptions
    );
    return { accessToken, refreshToken };
  },

  async saveRefreshToken(userId: string, token: string): Promise<void> {
    const decoded = jwt.verify(token, config.jwt.refreshSecret) as { exp: number };
    await prisma.refreshToken.create({
      data: {
        token,
        userId,
        expiresAt: new Date(decoded.exp * 1000),
      },
    });
  },

  async logout(userId: string, refreshToken?: string): Promise<void> {
    if (refreshToken) {
      await prisma.refreshToken.deleteMany({ where: { userId, token: refreshToken } });
    } else {
      await prisma.refreshToken.deleteMany({ where: { userId } });
    }
  },
};
