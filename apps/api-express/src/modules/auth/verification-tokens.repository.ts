import type { VerificationTokenType } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';

interface CreateTokenData {
  userId: string;
  type: VerificationTokenType;
  tokenHash: string;
  expiresAt: Date;
}

export const verificationTokensRepository = {
  create(data: CreateTokenData) {
    return prisma.verificationToken.create({ data });
  },

  findByHash(tokenHash: string) {
    return prisma.verificationToken.findUnique({ where: { tokenHash } });
  },

  consumeEmailVerification(tokenId: string, userId: string) {
    return prisma.$transaction(async (tx) => {
      const { count } = await tx.verificationToken.updateMany({
        where: { id: tokenId, usedAt: null },
        data: { usedAt: new Date() },
      });
      if (count !== 1) return false;

      await tx.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } });
      return true;
    });
  },

  deleteUnused(userId: string, type: VerificationTokenType) {
    return prisma.verificationToken.deleteMany({ where: { userId, type, usedAt: null } });
  },

  findLatestUnused(userId: string, type: VerificationTokenType) {
    return prisma.verificationToken.findFirst({
      where: { userId, type, usedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  },
};
