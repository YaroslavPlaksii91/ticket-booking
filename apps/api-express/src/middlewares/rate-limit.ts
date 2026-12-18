import { rateLimit } from 'express-rate-limit';
import { TooManyRequestsError } from '../common/errors.js';

export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, _res, next) => next(new TooManyRequestsError()),
});
