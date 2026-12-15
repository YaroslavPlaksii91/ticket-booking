import type { Response } from 'express';
import { config } from '../../config.js';

export const REFRESH_COOKIE = 'refresh_token';

export function setRefreshCookie(res: Response, token: string, expiresAt: Date) {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: 'strict',
    path: '/auth',
    expires: expiresAt,
  });
}
