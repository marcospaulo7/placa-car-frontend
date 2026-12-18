import { createIngressGate } from '../../../lib/server/ingress-gate';
import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { cookies } from 'next/headers';
import { browserSession, emailCookie, sessionPattern } from '../../../lib/server/browser-session';
import { readSmallJson } from '../../../lib/server/request-body';
import { isTrustedOrigin } from '../../../lib/server/request-origin';

const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };

function previewIngress() {
  const base = process.env.SERVICE_URL;
  const secret = process.env.VEHICLE_PREVIEW_BFF_SECRET?.trim();
  const ipHeader = process.env.VEHICLE_PREVIEW_TRUSTED_IP_HEADER?.trim();
  if (!base || !secret || Buffer.byteLength(secret) < 32 || /^placeholder/i.test(secret) || !ipHeader) return null;
  return { base, secret, ipHeader };
}

async function emailSessionHeaders(): Promise<Record<string, string>> {
  const token = (await cookies()).get(emailCookie)?.value;
  return token && sessionPattern.test(token) ? { 'x-placa-email-session': token } : {};
}

export async function GET() {
  const ingress = previewIngress();
  if (!ingress) return Response.json({ enabled: false, turnstileRequired: false }, { headers });
  try {
    const response = await fetch(new URL('/api/v1/vehicle-preview', ingress.base), {
      headers: await emailSessionHeaders(),
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw Error();
    const data = await response.json();
    return Response.json({
      enabled: data.enabled === true,
      turnstileRequired: data.turnstileRequired === true,
      ...(typeof data.turnstileSiteKey === 'string' ? { turnstileSiteKey: data.turnstileSiteKey } : {}),
    }, { headers });
  } catch {
    return Response.json({ enabled: false, turnstileRequired: false }, { headers, status: 503 });
  }
}

const gate = createIngressGate(12);
export function POST(request: Request) { return gate(() => handlePost(request)); }

async function handlePost(request: Request) {
  if (!isTrustedOrigin(request.headers.get('origin'))) return Response.json({ code: 'FORBIDDEN' }, { status: 403, headers });
  const body = await readSmallJson(request);
  const plate = body?.plate;
  const token = body?.turnstileToken;
  if (typeof plate !== 'string' || !/^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(plate) ||
      (typeof token !== 'string' || !token || token.length > 2048)) {
    return Response.json({ code: 'INVALID_REQUEST' }, { status: 400, headers });
  }
  try {
    const ingress = previewIngress();
    if (!ingress) return Response.json({ status: 'unavailable' }, { status: 503, headers });
    const { base, secret, ipHeader } = ingress;
    const candidate = request.headers.get(ipHeader)?.trim();
    if (!candidate || !isIP(candidate)) return Response.json({ status: 'unavailable' }, { status: 503, headers });
    const ip = candidate;
    const session = await browserSession();
    const timestamp = Date.now().toString();
    const signature = createHmac('sha256', secret)
      .update(JSON.stringify([timestamp, session, ip, plate, token]))
      .digest('hex');
    const response = await fetch(new URL('/api/v1/vehicle-preview', base), {
      method: 'POST',
      headers: {
        ...await emailSessionHeaders(),
        'Content-Type': 'application/json', 'x-placa-session': session,
        'x-placa-preview-timestamp': timestamp, 'x-placa-preview-signature': signature,
        'x-placa-preview-ip': ip,
      },
      body: JSON.stringify({ plate, turnstileToken: token }),
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(45000),
    });
    return Response.json(await response.json(), { status: response.status, headers: {
      ...headers, ...(response.status === 429 && { 'Retry-After': response.headers.get('Retry-After') ?? '60' }),
    } });
  } catch {
    return Response.json({ status: 'unavailable' }, { status: 503, headers });
  }
}
