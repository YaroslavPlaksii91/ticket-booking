import type { Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/require-auth.js';
import { getMe } from './users.service.js';

export async function meController(req: Request, res: Response) {
  res.json(await getMe(getAuthUser(req).id));
}
