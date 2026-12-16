import { UnauthorizedError } from '../../common/errors.js';
import { usersRepository } from './users.repository.js';

export async function getMe(userId: string) {
  const user = await usersRepository.findById(userId);
  if (!user) throw new UnauthorizedError();
  return user;
}
