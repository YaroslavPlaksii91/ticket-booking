import { config } from '../../config.js';
import {
  ConflictError,
  ForbiddenError,
  InvalidTokenError,
  PwnedPasswordError,
  UnauthorizedError,
} from '../../common/errors.js';
import { hashPassword, verifyPassword } from '../../lib/password.js';
import { logger } from '../../lib/logger.js';
import { isPasswordPwned } from '../../lib/pwned-passwords.js';
import { sendMail } from '../../lib/mailer.js';
import { generateToken, hashToken } from '../../lib/tokens.js';
import { signAccessToken } from '../../lib/jwt.js';
import type { User } from '../../generated/prisma/client.js';
import { usersRepository } from '../users/users.repository.js';
import type {
  LoginInput,
  RegisterInput,
  ResendVerificationInput,
  VerifyEmailInput,
} from './auth.schemas.js';
import { verificationEmail } from './auth.emails.js';
import { verificationTokensRepository } from './verification-tokens.repository.js';
import { refreshTokensRepository } from './refresh-tokens.repository.js';

const EMAIL_VERIFY_TTL_MS = 24 * 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function newRefreshToken() {
  const { token, tokenHash } = generateToken();
  return { token, tokenHash, expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS) };
}

async function sendVerificationEmail(user: Pick<User, 'id' | 'email' | 'name'>) {
  try {
    const { token, tokenHash } = generateToken();

    await verificationTokensRepository.create({
      userId: user.id,
      type: 'EMAIL_VERIFY',
      tokenHash,
      expiresAt: new Date(Date.now() + EMAIL_VERIFY_TTL_MS),
    });

    const url = new URL('/verify-email', config.APP_URL);
    url.searchParams.set('token', token);

    await sendMail({ to: user.email, ...verificationEmail(user.name, url.toString()) });
  } catch (err) {
    logger.error({ err, userId: user.id }, 'Failed to send verification email');
  }
}

export async function register({ email, password, name }: RegisterInput) {
  const existing = await usersRepository.findByEmail(email);
  if (existing) throw new ConflictError('Email is already registered');

  const pwned = await isPasswordPwned(password);
  if (pwned) throw new PwnedPasswordError();

  const passwordHash = await hashPassword(password);
  const user = await usersRepository.create({ email, passwordHash, name });
  await sendVerificationEmail(user);
  return user;
}

export async function verifyEmail({ token }: VerifyEmailInput) {
  const record = await verificationTokensRepository.findByHash(hashToken(token));

  if (!record || record.type !== 'EMAIL_VERIFY' || record.expiresAt < new Date()) {
    throw new InvalidTokenError();
  }

  const consumed = await verificationTokensRepository.consumeEmailVerification(
    record.id,
    record.userId,
  );
  if (!consumed) throw new InvalidTokenError();
}

export async function resendVerification({ email }: ResendVerificationInput) {
  const user = await usersRepository.findByEmail(email);
  if (!user || user.emailVerifiedAt) return;

  const latest = await verificationTokensRepository.findLatestUnused(user.id, 'EMAIL_VERIFY');
  if (latest && Date.now() - latest.createdAt.getTime() < RESEND_COOLDOWN_MS) return;

  await verificationTokensRepository.deleteUnused(user.id, 'EMAIL_VERIFY');
  await sendVerificationEmail(user);
}

// Used to keep login time the same whether or not the email exists
const dummyPasswordHash = await hashPassword('dummy-password-for-timing');

export async function login({ email, password }: LoginInput) {
  const user = await usersRepository.findByEmail(email);
  const passwordValid = await verifyPassword(user?.passwordHash ?? dummyPasswordHash, password);

  if (!user || !passwordValid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  if (user.blockedAt) {
    throw new ForbiddenError('Account is blocked');
  }

  const refreshToken = newRefreshToken();
  await refreshTokensRepository.create({
    userId: user.id,
    tokenHash: refreshToken.tokenHash,
    expiresAt: refreshToken.expiresAt,
  });

  const accessToken = await signAccessToken(user);
  const { passwordHash, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    accessToken,
    refreshToken: refreshToken.token,
    refreshTokenExpiresAt: refreshToken.expiresAt,
  };
}

export async function refresh(token?: string) {
  if (!token) throw new UnauthorizedError('Invalid refresh token');

  const record = await refreshTokensRepository.findByHash(hashToken(token));
  if (!record || record.expiresAt < new Date()) {
    throw new UnauthorizedError('Invalid refresh token');
  }

  if (record.revokedAt) {
    logger.warn({ userId: record.userId }, 'Refresh token reuse detected, revoking all sessions');
    await refreshTokensRepository.revokeAllForUser(record.userId);
    throw new UnauthorizedError('Invalid refresh token');
  }

  if (record.user.blockedAt) {
    await refreshTokensRepository.revokeAllForUser(record.userId);
    throw new ForbiddenError('Account is blocked');
  }

  const refreshToken = newRefreshToken();
  const rotated = await refreshTokensRepository.rotate(record.id, {
    userId: record.userId,
    tokenHash: refreshToken.tokenHash,
    expiresAt: refreshToken.expiresAt,
  });

  if (!rotated) {
    // Another request used this token between our read and the update
    await refreshTokensRepository.revokeAllForUser(record.userId);
    throw new UnauthorizedError('Invalid refresh token');
  }

  const accessToken = await signAccessToken(record.user);
  return {
    accessToken,
    refreshToken: refreshToken.token,
    refreshTokenExpiresAt: refreshToken.expiresAt,
  };
}

export async function logout(token?: string) {
  if (!token) return;
  await refreshTokensRepository.revokeByHash(hashToken(token));
}

export async function logoutAll(userId: string) {
  await refreshTokensRepository.revokeAllForUser(userId);
}
