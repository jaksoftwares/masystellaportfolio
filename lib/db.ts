import { Pool, type QueryResultRow } from 'pg';
import { env } from '@/lib/env';

declare global {
  // eslint-disable-next-line no-var
  var __stellaPool: Pool | undefined;
}

// One pool per process. Reused across hot reloads in development.
function getPool(): Pool {
  if (!globalThis.__stellaPool) {
    globalThis.__stellaPool = new Pool({
      connectionString: env.databaseUrl,
      max: 10,
      idleTimeoutMillis: 30_000,
    });
    // An idle client can drop (for example when the database restarts). Log it instead of crashing.
    globalThis.__stellaPool.on('error', (err) => {
      console.error('Database connection error', err.message);
    });
  }
  return globalThis.__stellaPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  const result = await getPool().query<T>(text, params);
  return result.rows;
}

export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

export async function withTransaction<T>(fn: (q: typeof query) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const txQuery: typeof query = async (text, params = []) =>
      (await client.query(text, params)).rows;
    const result = await fn(txQuery);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
