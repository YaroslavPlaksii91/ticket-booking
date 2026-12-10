import type { Request, Response } from 'express';
import type { RegisterInput, ResendVerificationInput, VerifyEmailInput } from './auth.schemas.js';
import { register, resendVerification, verifyEmail } from './auth.service.js';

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
