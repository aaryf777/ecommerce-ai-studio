/**
 * services/dbService.js
 * 
 * This module initializes a single Prisma Client instance
 * that can be shared across the whole Fastify backend.
 */

const { PrismaClient } = require('@prisma/client');

// Create Prisma client instance
const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'], // optional: helpful during dev
});

// Handle Prisma connection errors gracefully
prisma.$connect()
  .then(() => console.log('✅ Connected to PostgreSQL via Prisma'))
  .catch((err) => console.error('❌ Prisma connection error:', err));

// Graceful shutdown to prevent connection leaks
process.on('beforeExit', async () => {
  await prisma.$disconnect();
  console.log('🧹 Prisma client disconnected');
});

module.exports = prisma;
