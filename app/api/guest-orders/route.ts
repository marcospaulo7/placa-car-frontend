import { createIngressGate } from '../../../lib/server/ingress-gate';
import { readAnalyticsSession } from '../../../lib/server/analytics-session';
import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { emailCookie, sessionPattern } from '../../../lib/server/browser-session';
import { isTrustedOrigin } from '../../../lib/server/request-origin';
import { readSmallJson } from '../../../lib/server/request-body';

const cookie = 'placa_session';
const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };

async function forward(request?: Request) {
  try {
    const base = process.env.SERVICE_URL;
    if (!base) throw Error('SERVICE_UNAVAILABLE');
    const url = new URL('/api/v1/guest-orders', base);
    if (!request) {
      const response = await fetch(url, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(5000) });
      return Response.json(await response.json(), { status: response.status, headers: {
      ...headers, ...(response.status === 429 && { 'Retry-After': response.headers.get('Retry-After') ?? '60' }),
    } });
    }
    if (!isTrustedOrigin(request.headers.get('origin'))) return Response.json({ code: 'FORBIDDEN' }, { headers, status: 403 });
    const body = await readSmallJson(request);
    if (!body) return Response.json({ code: 'INVALID_REQUEST' }, { headers, status: 400 });
    const jar = await cookies();
    const existing = jar.get(cookie)?.value;
    const session = existing && sessionPattern.test(existing) ? existing : randomBytes(32).toString('base64url');
    jar.set(cookie, session, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 30 * 86400,
    });
    const emailSession = jar.get(emailCookie)?.value;
    const analyticsSession = process.env.FEATURE_POSTHOG_ENABLED === 'true' && request.headers.get('dnt') !== '1'
      ? await readAnalyticsSession() : undefined;
    const response = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-placa-session': session,
        ...(analyticsSession ? { 'x-placa-analytics-session': analyticsSession } : {}),
        ...(emailSession && sessionPattern.test(emailSession) ? { 'x-placa-email-session': emailSession } : {}),
      },
      body: JSON.stringify(body), cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15000),
    });
    return Response.json(await response.json(), { status: response.status, headers: {
      ...headers, ...(response.status === 429 && { 'Retry-After': response.headers.get('Retry-After') ?? '60' }),
    } });
  } catch {
    return Response.json({ code: 'UNAVAILABLE' }, { headers, status: 503 });
  }
}

export function GET() { return forward(); }
const gate = createIngressGate(12);
export function POST(request: Request) { return gate(() => forward(request)); }
