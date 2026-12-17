import type { Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/require-auth.js';
import type { IdParams } from '../../common/http.schemas.js';
import { blockUser, getMe, unblockUser } from './users.service.js';

export async function meController(req: Request, res: Response) {
  res.json(await getMe(getAuthUser(req).id));
}

export async function blockUserController(req: Request<IdParams>, res: Response) {
  res.json(await blockUser(req.params.id));
}

export async function unblockUserController(req: Request<IdParams>, res: Response) {
  res.json(await unblockUser(req.params.id));
}
