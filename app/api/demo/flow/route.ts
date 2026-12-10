import { isTrustedOrigin } from '../../../../lib/server/request-origin';
import { readSmallJson } from '../../../../lib/server/request-body';

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
  if (!isTrustedOrigin(request.headers.get('origin'))) {
    return Response.json({ code: 'FORBIDDEN' }, { status: 403, headers });
  }
  try {
    const body = await readSmallJson(request);
    if (!body) return Response.json({ code: 'INVALID_REQUEST' }, { status: 400, headers });
    const base = process.env.SERVICE_URL;
    if (!base) throw Error('SERVICE_UNAVAILABLE');
    const response = await fetch(new URL('/api/demo/flow', base), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    return Response.json(await response.json(), { status: response.status, headers });
  } catch {
    return Response.json({ code: 'SERVICE_UNAVAILABLE' }, { status: 503, headers });
  }
}
