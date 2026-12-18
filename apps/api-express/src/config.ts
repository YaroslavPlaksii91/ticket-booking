import { z } from 'zod';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal']).optional(),
    CORS_ORIGINS: z
      .string()
      .default('http://localhost:3000')
      .transform((value) => value.split(',').map((origin) => origin.trim()))
      // Credentials require exact origins: '*' or a typo would silently break CORS
      .pipe(z.array(z.url())),
    DATABASE_URL: z.url(),
    SMTP_HOST: z.string().default('localhost'),
    SMTP_PORT: z.coerce.number().int().default(1025),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),
    MAIL_FROM: z.string().default('Ticket Booking <no-reply@booking.local>'),
    APP_URL: z.url().default('http://localhost:3000'),
    JWT_ACCESS_SECRET: z.string().min(32),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production' && (!env.SMTP_USER || !env.SMTP_PASS)) {
      ctx.addIssue({
        code: 'custom',
        path: ['SMTP_USER'],
        message: 'SMTP_USER and SMTP_PASS are required in production',
      });
    }
  });

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  process.exit(1);
}

export const config = {
  ...result.data,
  isProduction: result.data.NODE_ENV === 'production',
};
