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
      return Response.json(await response.json(), { headers, status: response.status });
    }
    if (!isTrustedOrigin(request.headers.get('origin'))) return Response.json({ code: 'FORBIDDEN' }, { headers, status: 403 });
    const body = await readSmallJson(request);
    if (!body) return Response.json({ code: 'INVALID_REQUEST' }, { headers, status: 400 });
    const jar = await cookies();
    if (body.action === 'forget') {
      jar.delete(cookie);
      return Response.json({ ok: true }, { headers });
    }
    const existing = jar.get(cookie)?.value;
    const session = existing && /^[A-Za-z0-9_-]{43}$/.test(existing) ? existing : randomBytes(32).toString('base64url');
    if (body.action !== 'recover') {
      jar.set(cookie, session, {
        httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 30 * 86400,
      });
    }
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
    return Response.json(await response.json(), { headers, status: response.status });
  } catch {
    return Response.json({ code: 'UNAVAILABLE' }, { headers, status: 503 });
  }
}

export function GET() { return forward(); }
export function POST(request: Request) { return forward(request); }
