import { Router } from 'express';
import { requireAuth, requireRole } from '../../middlewares/require-auth.js';
import { validate } from '../../middlewares/validate.js';
import { idParamsSchema } from '../../common/http.schemas.js';
import { blockUserController, meController, unblockUserController } from './users.controller.js';

export const usersRouter = Router();

usersRouter.get('/me', requireAuth, meController);
usersRouter.post(
  '/:id/block',
  requireAuth,
  requireRole('ADMIN'),
  validate({ params: idParamsSchema }),
  blockUserController,
);
usersRouter.post(
  '/:id/unblock',
  requireAuth,
  requireRole('ADMIN'),
  validate({ params: idParamsSchema }),
  unblockUserController,
);
