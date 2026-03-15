import dotenv from 'dotenv';
import path from 'path';

// Load .env from backend root (run from backend/ or project root)
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), 'backend/.env') });

const nodeEnv = process.env.NODE_ENV ?? 'development';

// Fail fast in production if required env vars are missing
if (nodeEnv === 'production') {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required in production. Set it in Render (and DIRECT_URL if using Prisma migrations).');
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
    throw new Error('JWT_SECRET is required in production and must be at least 16 characters.');
  }
}

// Ensure Supabase/Postgres URL has SSL when not local
function normalizeDatabaseUrl(url: string | undefined): string | undefined {
  if (!url) return url;
  try {
    const u = new URL(url.replace(/^postgresql:\/\//, 'https://'));
    if (u.hostname.endsWith('supabase.co') && !url.includes('sslmode=')) {
      return url.includes('?') ? `${url}&sslmode=require` : `${url}?sslmode=require`;
    }
  } catch {
    // ignore
  }
  return url;
}

const rawDbUrl = process.env.DATABASE_URL;
const databaseUrl = normalizeDatabaseUrl(rawDbUrl) ?? rawDbUrl;
if (databaseUrl && databaseUrl !== rawDbUrl) {
  process.env.DATABASE_URL = databaseUrl;
}

export const config = {
  nodeEnv,
  port: parseInt(process.env.PORT ?? '4000', 10),
  apiPrefix: process.env.API_PREFIX ?? '/api/v1',

  jwt: {
    secret: process.env.JWT_SECRET ?? 'default-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? 'default-refresh-secret',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '30d',
  },

  database: {
    url: databaseUrl,
  },

  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
  },

  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID,
    keySecret: process.env.RAZORPAY_KEY_SECRET,
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET,
  },

  frontend: {
    url: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  },

  logLevel: process.env.LOG_LEVEL ?? 'info',
} as const;

export const isProduction = config.nodeEnv === 'production';
