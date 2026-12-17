import { ForbiddenError, NotFoundError, UnauthorizedError } from '../../common/errors.js';
import { refreshTokensRepository } from '../auth/refresh-tokens.repository.js';
import { usersRepository } from './users.repository.js';

export async function getMe(userId: string) {
  const user = await usersRepository.findById(userId);
  if (!user) throw new UnauthorizedError();
  return user;
}

async function getUserById(id: string) {
  const user = await usersRepository.findById(id);
  if (!user) throw new NotFoundError('User not found');
  return user;
}

export async function blockUser(id: string) {
  const user = await getUserById(id);
  if (user.role === 'ADMIN') throw new ForbiddenError('Admins cannot be blocked');
  if (user.blockedAt) return user;

  const blocked = await usersRepository.update(id, { blockedAt: new Date() });
  await refreshTokensRepository.revokeAllForUser(id);
  return blocked;
}

export async function unblockUser(id: string) {
  await getUserById(id);
  return usersRepository.update(id, { blockedAt: null });
}
