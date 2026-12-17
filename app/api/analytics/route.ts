import { analyticsToken, clearAnalyticsSession, readAnalyticsSession, setAnalyticsSession } from '../../../lib/server/analytics-session';
import { readSmallJson } from '../../../lib/server/request-body';
import { isTrustedOrigin } from '../../../lib/server/request-origin';

const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };

export async function GET() {
  const enabled = process.env.FEATURE_POSTHOG_ENABLED === 'true';
  return Response.json({ enabled, consent: enabled && Boolean(await readAnalyticsSession()) }, { headers });
}

export async function POST(request: Request) {
  if (!isTrustedOrigin(request.headers.get('origin'))) return new Response(null, { status: 403, headers });
  const body = await readSmallJson(request);
  if (!body || (body.action !== 'consent' && body.action !== 'event') ||
      (body.action === 'consent' && typeof body.enabled !== 'boolean')) {
    return new Response(null, { status: 400, headers });
  }
  const revoking = body.action === 'consent' && body.enabled === false;
  if (request.headers.get('dnt') === '1' && !revoking) return new Response(null, { status: 403, headers });
  if (process.env.FEATURE_POSTHOG_ENABLED !== 'true' && !revoking) return new Response(null, { status: 503, headers });

  try {
    const existing = await readAnalyticsSession();
    if (!existing && (revoking || body.action === 'event')) return new Response(null, { status: 204, headers });
    const service = process.env.SERVICE_URL;
    const secret = process.env.POSTHOG_EVENT_BFF_SECRET;
    if (!service || !secret || Buffer.byteLength(secret) < 32 || /^PLACEHOLDER/i.test(secret)) {
      return new Response(null, { status: 503, headers });
    }
    const token = existing ?? analyticsToken();
    const response = await fetch(new URL('/api/internal/analytics', service), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + secret, 'x-placa-analytics-session': token },
      body: JSON.stringify(body), cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) return new Response(null, { status: response.status, headers });
    if (body.action === 'consent') {
      if (revoking) await clearAnalyticsSession();
      else await setAnalyticsSession(token);
    }
    return new Response(null, { status: 204, headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
