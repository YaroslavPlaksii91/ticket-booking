import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../common/errors.js';
import { verifyAccessToken } from '../lib/jwt.js';

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.get('authorization');

  if (!header?.startsWith('Bearer ')) {
    next(new UnauthorizedError());
    return;
  }

  try {
    req.user = await verifyAccessToken(header.slice('Bearer '.length));
  } catch {
    next(new UnauthorizedError('Invalid or expired access token'));
    return;
  }

  next();
}

export function getAuthUser(req: Request) {
  if (!req.user) throw new UnauthorizedError();
  return req.user;
}
