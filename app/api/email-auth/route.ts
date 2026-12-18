import { createIngressGate } from '../../../lib/server/ingress-gate';
import { readAnalyticsSession } from '../../../lib/server/analytics-session';
import { cookies } from 'next/headers';
import { browserSession, emailCookie, sessionCookieOptions, sessionPattern } from '../../../lib/server/browser-session';
import { readSmallJson } from '../../../lib/server/request-body';
import { isTrustedOrigin } from '../../../lib/server/request-origin';

const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };

const gate = createIngressGate(12);
export function POST(request: Request) { return gate(() => handlePost(request)); }

async function handlePost(request: Request) {
  if (!isTrustedOrigin(request.headers.get('origin'))) return Response.json({ code: 'FORBIDDEN' }, { status: 403, headers });
  const body = await readSmallJson(request);
  const action = body?.action;
  if (action !== 'request' && action !== 'verify' && action !== 'session' && action !== 'logout') {
    return Response.json({ code: 'INVALID_REQUEST' }, { status: 400, headers });
  }

  const email = body?.email;
  const code = body?.code;
  if ((action === 'request' || action === 'verify') && (typeof email !== 'string' || email.length > 254)) {
    return Response.json({ code: 'INVALID_REQUEST' }, { status: 400, headers });
  }
  if (action === 'verify' && (typeof code !== 'string' || !/^\d{6}$/.test(code))) {
    return Response.json({ code: 'INVALID_REQUEST' }, { status: 400, headers });
  }

  try {
    const jar = await cookies();
    const emailSession = jar.get(emailCookie)?.value;
    const analyticsSession = process.env.FEATURE_POSTHOG_ENABLED === 'true' && request.headers.get('dnt') !== '1'
      ? await readAnalyticsSession() : undefined;
    if (action === 'session' && (!emailSession || !sessionPattern.test(emailSession))) {
      if (emailSession) jar.delete(emailCookie);
      return Response.json({ email: null }, { headers });
    }
    if (action === 'logout') {
      jar.delete(emailCookie);
      if (!emailSession || !sessionPattern.test(emailSession)) return Response.json({ ok: true }, { headers });
    }
    const base = process.env.SERVICE_URL;
    if (!base) throw Error();
    const response = await fetch(new URL('/api/v1/email-auth', base), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-placa-session': await browserSession(),
        ...(analyticsSession ? { 'x-placa-analytics-session': analyticsSession } : {}),
        ...(emailSession && sessionPattern.test(emailSession) ? { 'x-placa-email-session': emailSession } : {}),
      },
      body: JSON.stringify({ action, email, code }),
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(12000),
    });
    if (action === 'session' && response.status === 401) {
      jar.delete(emailCookie);
      return Response.json({ email: null }, { headers });
    }
    if (!response.ok) return Response.json({ code: 'UNAVAILABLE' }, { status: response.status, headers });
    if (action === 'request' || action === 'logout') {
      return Response.json({ ok: true }, { status: action === 'request' ? 202 : 200, headers });
    }
    const data = await response.json();
    if (action === 'verify') {
      if (typeof data.session !== 'string' || !sessionPattern.test(data.session) || typeof data.email !== 'string') throw Error();
      jar.set(emailCookie, data.session, sessionCookieOptions(43200));
    }
    return Response.json({ email: typeof data.email === 'string' ? data.email : null }, { headers });
  } catch {
    return Response.json({ code: 'UNAVAILABLE' }, { status: 503, headers });
  }
}
