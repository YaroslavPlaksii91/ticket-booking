import { jwtVerify, SignJWT } from 'jose';
import { z } from 'zod';
import { config } from '../config.js';
import { Role } from '../generated/prisma/client.js';

export interface AuthUser {
  id: string;
  role: Role;
}

const secret = new TextEncoder().encode(config.JWT_ACCESS_SECRET);
const ACCESS_TOKEN_TTL = '15m';

const accessTokenPayloadSchema = z.object({
  sub: z.uuid(),
  role: z.enum(Role),
});

export function signAccessToken(user: { id: string; role: Role }) {
  return new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_TTL)
    .sign(secret);
}

export async function verifyAccessToken(token: string): Promise<AuthUser> {
  const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] });
  const { sub, role } = accessTokenPayloadSchema.parse(payload);
  return { id: sub, role };
}
