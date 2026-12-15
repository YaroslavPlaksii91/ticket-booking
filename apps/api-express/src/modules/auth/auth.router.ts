import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import {
  loginController,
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
authRouter.post('/login', validate({ body: loginSchema }), loginController);
