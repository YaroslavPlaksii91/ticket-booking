import type { Request, Response } from 'express';
import { getHealth, isDatabaseReady } from './health.service.js';

export function healthController(_req: Request, res: Response) {
  res.json(getHealth());
}

export async function readinessController(_req: Request, res: Response) {
  const database = await isDatabaseReady();

  res.status(database ? 200 : 503).json({
    status: database ? 'ok' : 'unavailable',
    checks: { database: database ? 'ok' : 'down' },
  });
}
