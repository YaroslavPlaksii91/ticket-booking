import type { Request, Response } from 'express';
import type {
  LoginInput,
  RegisterInput,
  ResendVerificationInput,
  VerifyEmailInput,
} from './auth.schemas.js';
import {
  login,
  logout,
  logoutAll,
  refresh,
  register,
  resendVerification,
  verifyEmail,
} from './auth.service.js';
import {
  clearRefreshCookie,
  isMobileClient,
  readRefreshToken,
  setRefreshCookie,
} from './auth.cookies.js';
import { getAuthUser } from '../../middlewares/require-auth.js';

export async function registerController(
  req: Request<unknown, unknown, RegisterInput>,
  res: Response,
) {
  const user = await register(req.body);
  res.status(201).json(user);
}

export async function verifyEmailController(
  req: Request<unknown, unknown, VerifyEmailInput>,
  res: Response,
) {
  await verifyEmail(req.body);
  res.status(204).end();
}

export async function resendVerificationController(
  req: Request<unknown, unknown, ResendVerificationInput>,
  res: Response,
) {
  await resendVerification(req.body);
  res.status(204).end();
}

export async function loginController(req: Request<unknown, unknown, LoginInput>, res: Response) {
  const { user, accessToken, refreshToken, refreshTokenExpiresAt } = await login(req.body);

  if (isMobileClient(req)) {
    res.json({ user, accessToken, refreshToken });
    return;
  }

  setRefreshCookie(res, refreshToken, refreshTokenExpiresAt);
  res.json({ user, accessToken });
}

export async function refreshController(req: Request, res: Response) {
  const { accessToken, refreshToken, refreshTokenExpiresAt } = await refresh(readRefreshToken(req));

  if (isMobileClient(req)) {
    res.json({ accessToken, refreshToken });
    return;
  }

  setRefreshCookie(res, refreshToken, refreshTokenExpiresAt);
  res.json({ accessToken });
}

export async function logoutController(req: Request, res: Response) {
  await logout(readRefreshToken(req));
  if (!isMobileClient(req)) clearRefreshCookie(res);
  res.status(204).end();
}

export async function logoutAllController(req: Request, res: Response) {
  await logoutAll(getAuthUser(req).id);
  if (!isMobileClient(req)) clearRefreshCookie(res);
  res.status(204).end();
}
