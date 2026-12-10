import { browserSession } from '../../../lib/server/browser-session';
import { readSmallJson } from '../../../lib/server/request-body';
import { isTrustedOrigin } from '../../../lib/server/request-origin';

const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };

export async function POST(request: Request) {
  if (!isTrustedOrigin(request.headers.get('origin'))) return Response.json({ code: 'FORBIDDEN' }, { status: 403, headers });
  const body = await readSmallJson(request);
  if (typeof body?.plate !== 'string' || !/^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(body.plate)) {
    return Response.json({ code: 'INVALID_REQUEST' }, { status: 400, headers });
  }
  try {
    const base = process.env.SERVICE_URL;
    if (!base) throw Error();
    const response = await fetch(new URL('/api/v1/vehicle-preview', base), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-placa-session': await browserSession() },
      body: JSON.stringify({ plate: body.plate }),
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(45000),
    });
    return Response.json(await response.json(), { status: response.status, headers });
  } catch {
    return Response.json({ status: 'unavailable' }, { status: 503, headers });
  }
}
