import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export const createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool({
      host: process.env['SQL_HOST'],
      user: process.env['SQL_USER'],
      password: process.env['SQL_PASSWORD'],
      database: process.env['SQL_DB_NAME'],
      max: 10,
      idleTimeoutMillis: 15000,
      connectionTimeoutMillis: 20000,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10000,
    });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });

const TRANSIENT_CODES = new Set([
  'ECONNRESET',
  'EPIPE',
  'ETIMEDOUT',
  'ENOTFOUND',
  'ECONNREFUSED',
  '57P01',
  '57P02',
  '57P03',
  '08000',
  '08003',
  '08006',
]);

const TRANSIENT_MESSAGES = [
  'connection terminated unexpectedly',
  'connection terminated',
  'client has encountered a connection error',
  'terminating connection',
  'the database system is starting up',
  'socket hang up',
  'econnreset',
];

function isTransientDbError(error: unknown): boolean {
  let curr: unknown = error;
  for (let depth = 0; depth < 5 && curr; depth++) {
    if (typeof curr === 'object' && curr !== null) {
      const rec = curr as { code?: unknown; message?: unknown; cause?: unknown };
      if (typeof rec.code === 'string' && TRANSIENT_CODES.has(rec.code)) {
        return true;
      }
      if (typeof rec.message === 'string') {
        const lower = rec.message.toLowerCase();
        if (TRANSIENT_MESSAGES.some((m) => lower.includes(m))) {
          return true;
        }
      }
      curr = rec.cause;
    } else {
      break;
    }
  }
  return false;
}

/**
 * Automatically retries transient Cloud SQL scale-to-zero wake-up or idle socket drops.
 */
export async function withDbRetry<T>(
  operation: () => Promise<T>,
  maxAttempts = 3,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts && isTransientDbError(error)) {
        const delayMs = attempt * 500;
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}
