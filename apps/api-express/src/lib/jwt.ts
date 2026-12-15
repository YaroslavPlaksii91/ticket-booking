import { SignJWT } from 'jose';
import { config } from '../config.js';
import type { Role } from '../generated/prisma/client.js';

const secret = new TextEncoder().encode(config.JWT_ACCESS_SECRET);
const ACCESS_TOKEN_TTL = '15m';

export function signAccessToken(user: { id: string; role: Role }) {
  return new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_TTL)
    .sign(secret);
}
