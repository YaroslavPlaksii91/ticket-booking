import type { Request, Response } from 'express';
import type { RegisterInput } from './auth.schemas.js';
import { register } from './auth.service.js';

export async function registerController(
  req: Request<unknown, unknown, RegisterInput>,
  res: Response,
) {
  const user = await register(req.body);
  res.status(201).json(user);
}
