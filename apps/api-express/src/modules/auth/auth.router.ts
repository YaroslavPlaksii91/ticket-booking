import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { requireAuth } from '../../middlewares/require-auth.js';
import { loginRateLimit } from '../../middlewares/rate-limit.js';
import {
  loginController,
  logoutAllController,
  logoutController,
  refreshController,
  registerController,
  resendVerificationController,
  verifyEmailController,
} from './auth.controller.js';
import {
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  verifyEmailSchema,
} from './auth.schemas.js';

export const authRouter = Router();

authRouter.post('/register', validate({ body: registerSchema }), registerController);
authRouter.post('/verify-email', validate({ body: verifyEmailSchema }), verifyEmailController);
authRouter.post(
  '/resend-verification',
  validate({ body: resendVerificationSchema }),
  resendVerificationController,
);
authRouter.post('/login', loginRateLimit, validate({ body: loginSchema }), loginController);
authRouter.post('/refresh', refreshController);
authRouter.post('/logout', logoutController);
authRouter.post('/logout-all', requireAuth, logoutAllController);
