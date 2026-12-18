import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { requestId } from './middlewares/request-id.js';
import { httpLogger } from './middlewares/http-logger.js';
import { errorHandler } from './middlewares/error-handler.js';
import { notFound } from './middlewares/not-found.js';
import { healthRouter } from './modules/health/health.router.js';
import { eventsRouter } from './modules/events/events.router.js';
import { authRouter } from './modules/auth/auth.router.js';
import { usersRouter } from './modules/users/users.router.js';
import { config } from './config.js';

export const app = express();

app.use(requestId);
app.use(httpLogger);
// API serves only JSON, so the strictest policy fits: load nothing, never be framed
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: false,
      directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] },
    },
    xFrameOptions: { action: 'deny' },
  }),
);
app.use(cors({ origin: config.CORS_ORIGINS, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.use('/health', healthRouter);
app.use('/events', eventsRouter);
app.use('/auth', authRouter);
app.use('/users', usersRouter);

app.use(notFound);
app.use(errorHandler);
