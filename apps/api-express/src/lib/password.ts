import { hash, verify } from '@node-rs/argon2';

// argon2id with OWASP-recommended minimum parameters: 19 MiB memory, 2 iterations
const options = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

export function hashPassword(password: string) {
  return hash(password, options);
}

export function verifyPassword(passwordHash: string, password: string) {
  return verify(passwordHash, password);
}
