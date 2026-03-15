#!/usr/bin/env node
/**
 * Quick DB connection check. Run from backend folder: node scripts/check-db.js
 * Requires: npm install dotenv (or run from backend where dotenv is already a dep)
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  try {
    await prisma.$connect();
    console.log('✓ Database connection OK');
    const users = await prisma.user.count();
    const schools = await prisma.school.count();
    console.log(`  User table: ${users} row(s)`);
    console.log(`  School table: ${schools} row(s)`);
    try {
      const evalCount = await prisma.profileEvaluation.count();
      console.log(`  ProfileEvaluation table: ${evalCount} row(s)`);
    } catch (e) {
      console.log('  ProfileEvaluation table: not found or not migrated yet');
    }
  } catch (err) {
    console.error('✗ Database connection failed:', err.message);
    if (err.message && err.message.includes('Authentication')) {
      console.error('\nTip: If your password contains @ or #, URL-encode it in DATABASE_URL (@ → %40, # → %23)');
    }
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
