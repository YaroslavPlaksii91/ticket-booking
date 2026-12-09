import { existsSync } from 'node:fs';
import { defineConfig } from 'drizzle-kit';

const envFile = '../../.env';
if (existsSync(envFile)) process.loadEnvFile(envFile);

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set');

export default defineConfig({
  dialect: 'postgresql',
  out: './src/db/drizzle',
  dbCredentials: { url },
  tablesFilter: ['!_prisma_migrations'],
});
