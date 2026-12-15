import { prisma } from '../../lib/prisma.js';

interface CreateRefreshTokenData {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

export const refreshTokensRepository = {
  create(data: CreateRefreshTokenData) {
    return prisma.refreshToken.create({ data });
  },
};
