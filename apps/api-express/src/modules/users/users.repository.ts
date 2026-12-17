import { prisma } from '../../lib/prisma.js';

interface CreateUserData {
  email: string;
  passwordHash: string;
  name: string;
}

interface UpdateUserData {
  blockedAt?: Date | null;
}

export const usersRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  create(data: CreateUserData) {
    return prisma.user.create({ data, omit: { passwordHash: true } });
  },

  findById(id: string) {
    return prisma.user.findUnique({ where: { id }, omit: { passwordHash: true } });
  },

  update(id: string, data: UpdateUserData) {
    return prisma.user.update({ where: { id }, data, omit: { passwordHash: true } });
  },
};
