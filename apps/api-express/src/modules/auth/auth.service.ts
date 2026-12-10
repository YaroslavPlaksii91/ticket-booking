import { ConflictError } from '../../common/errors.js';
import { hashPassword } from '../../lib/password.js';
import { usersRepository } from '../users/users.repository.js';
import type { RegisterInput } from './auth.schemas.js';

export async function register({ email, password, name }: RegisterInput) {
  const existing = await usersRepository.findByEmail(email);
  if (existing) throw new ConflictError('Email is already registered');

  const passwordHash = await hashPassword(password);
  return usersRepository.create({ email, passwordHash, name });
}
