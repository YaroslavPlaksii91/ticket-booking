import { createHash } from 'node:crypto';
import { logger } from './logger.js';

const RANGE_URL = 'https://api.pwnedpasswords.com/range/';
const TIMEOUT_MS = 2000;

export async function isPasswordPwned(password: string): Promise<boolean> {
  const hash = createHash('sha1').update(password).digest('hex').toUpperCase();
  const prefix = hash.slice(0, 5);
  const suffix = hash.slice(5);

  try {
    const res = await fetch(RANGE_URL + prefix, {
      headers: { 'Add-Padding': 'true', 'User-Agent': 'ticket-booking-api' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`Pwned Passwords responded with ${res.status}`);

    const body = await res.text();
    return body.split('\n').some((line) => {
      const [lineSuffix, count] = line.trim().split(':');
      // Padding lines have a count of 0
      return lineSuffix === suffix && Number(count) > 0;
    });
  } catch (err) {
    // Fail open: an outage of a third-party service must not block registration
    logger.warn({ err }, 'Pwned Passwords check failed, skipping it');
    return false;
  }
}
