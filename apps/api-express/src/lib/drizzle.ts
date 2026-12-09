import { drizzle } from 'drizzle-orm/node-postgres';
import { config } from '../config.js';
import * as relations from '../db/drizzle/relations.js';
import * as schema from '../db/drizzle/schema.js';

export const db = drizzle(config.DATABASE_URL, {
  schema: { ...schema, ...relations },
  logger: !config.isProduction,
});
