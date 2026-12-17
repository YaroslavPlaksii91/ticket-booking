import type { NextFunction, Request, Response } from 'express';
import { ForbiddenError, UnauthorizedError } from '../common/errors.js';
import { verifyAccessToken } from '../lib/jwt.js';
import type { Role } from '../generated/prisma/client.js';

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

export function getAuthUser(req: Pick<Request, 'user'>) {
  if (!req.user) throw new UnauthorizedError();
  return req.user;
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!roles.includes(getAuthUser(req).role)) {
      next(new ForbiddenError());
      return;
    }
    next();
  };
}
