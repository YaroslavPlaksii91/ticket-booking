import { logger } from '../../lib/logger.js';
import { prisma } from '../../lib/prisma.js';

export function getHealth() {
  return {
    status: 'ok',
    uptime: Math.round(process.uptime()),
  };
}

export async function isDatabaseReady() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (err) {
    logger.warn({ err }, 'Database readiness check failed');
    return false;
  }
}
