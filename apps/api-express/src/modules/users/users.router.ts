import { Router } from 'express';
import { requireAuth } from '../../middlewares/require-auth.js';
import { meController } from './users.controller.js';

export const usersRouter = Router();

usersRouter.get('/me', requireAuth, meController);
