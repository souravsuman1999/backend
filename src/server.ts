import app from './app.js';
import { config } from './config/index.js';
import { prisma } from './lib/prisma.js';
import { seedDefaultSchools } from './seed/defaultSchools.js';

// Debug env (mask secrets)
function maskUrl(url: string): string {
  try {
    const u = url.replace(/^postgresql:\/\//, 'https://');
    const parsed = new URL(u);
    if (parsed.password) parsed.password = '***';
    return parsed.toString().replace(/^https:\/\//, 'postgresql://');
  } catch {
    return url ? '[invalid]' : '[missing]';
  }
}
console.log('DATABASE_URL', process.env.DATABASE_URL ? maskUrl(process.env.DATABASE_URL) : 'MISSING');
console.log('JWT_SECRET', process.env.JWT_SECRET ? '***' : 'MISSING');

const server = app.listen(config.port, async () => {
  console.log(`Server running on port ${config.port} (${config.nodeEnv})`);
  console.log(`API: ${config.apiPrefix}`);
  try {
    await seedDefaultSchools();
  } catch (e) {
    console.error('Default schools seed failed:', e);
  }
});

const shutdown = async () => {
  server.close(() => {
    console.log('HTTP server closed');
  });
  await prisma.$disconnect();
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
