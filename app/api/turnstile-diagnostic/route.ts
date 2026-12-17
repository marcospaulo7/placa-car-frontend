import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { cookies } from 'next/headers';
import { browserSession, emailCookie, sessionPattern } from '../../../lib/server/browser-session';
import { readSmallJson } from '../../../lib/server/request-body';
import { isTrustedOrigin } from '../../../lib/server/request-origin';

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' };
  if (!isTrustedOrigin(request.headers.get('origin'))) return Response.json({}, { status: 403, headers });
  const body = await readSmallJson(request);
  if (!body || typeof body.token !== 'string' || body.token.length > 2048) return Response.json({}, { status: 400, headers });
  const email = (await cookies()).get(emailCookie)?.value;
  if (!email || !sessionPattern.test(email)) return Response.json({}, { status: 401, headers });
  const base = process.env.SERVICE_URL;
  const key = process.env.VEHICLE_PREVIEW_BFF_SECRET?.trim();
  const ipHeader = process.env.VEHICLE_PREVIEW_TRUSTED_IP_HEADER?.trim();
  const ip = ipHeader ? request.headers.get(ipHeader)?.trim() : undefined;
  if (!base || !key || Buffer.byteLength(key) < 32 || !ip || !isIP(ip)) return Response.json({}, { status: 503, headers });
  try {
    const session = await browserSession();
    const timestamp = Date.now().toString();
    const signature = createHmac('sha256', key)
      .update(JSON.stringify([timestamp, session, ip, 'turnstile-diagnostic', body.token])).digest('hex');
    const response = await fetch(new URL('/api/v1/turnstile-diagnostic', base), {
      method: 'POST',
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(9000),
      headers: {
        'Content-Type': 'application/json',
        'x-placa-email-session': email,
        'x-placa-session': session,
        'x-placa-preview-ip': ip,
        'x-placa-preview-timestamp': timestamp,
        'x-placa-preview-signature': signature,
      },
      body: JSON.stringify({ token: body.token }),
    });
    return Response.json(await response.json(), { status: response.status, headers });
  } catch {
    return Response.json({}, { status: 503, headers });
  }
}
