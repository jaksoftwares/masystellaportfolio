import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Liveness and database check for container health probes and uptime monitors. */
export async function GET() {
  try {
    await query('SELECT 1');
    return Response.json({ status: 'ok', database: 'ok' });
  } catch {
    return Response.json({ status: 'degraded', database: 'unavailable' }, { status: 503 });
  }
}
