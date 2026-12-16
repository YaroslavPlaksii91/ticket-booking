import type { Request, Response } from 'express';
import { config } from '../../config.js';

export const REFRESH_COOKIE = 'refresh_token';

const refreshCookieOptions = {
  httpOnly: true,
  secure: config.isProduction,
  sameSite: 'strict',
  path: '/auth',
} as const;

export function isMobileClient(req: Pick<Request, 'get'>) {
  return req.get('x-client-type') === 'mobile';
}

export function setRefreshCookie(res: Response, token: string, expiresAt: Date) {
  res.cookie(REFRESH_COOKIE, token, { ...refreshCookieOptions, expires: expiresAt });
}

export function clearRefreshCookie(res: Response) {
  res.clearCookie(REFRESH_COOKIE, refreshCookieOptions);
}

export function readRefreshToken(req: Request): string | undefined {
  const token: unknown = isMobileClient(req)
    ? req.body?.refreshToken
    : req.cookies?.[REFRESH_COOKIE];
  return typeof token === 'string' && token.length > 0 ? token : undefined;
}
