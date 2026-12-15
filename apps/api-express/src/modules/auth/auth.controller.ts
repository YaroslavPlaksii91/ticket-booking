import type { Request, Response } from 'express';
import type {
  LoginInput,
  RegisterInput,
  ResendVerificationInput,
  VerifyEmailInput,
} from './auth.schemas.js';
import { login, register, resendVerification, verifyEmail } from './auth.service.js';
import { setRefreshCookie } from './auth.cookies.js';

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

  if (req.get('x-client-type') === 'mobile') {
    res.json({ user, accessToken, refreshToken });
    return;
  }

  setRefreshCookie(res, refreshToken, refreshTokenExpiresAt);
  res.json({ user, accessToken });
}
