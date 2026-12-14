import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { sessionCookieOptions, sessionPattern } from './browser-session';

const analyticsCookie = 'placa_analytics_session';
const lifetimeSeconds = 30 * 24 * 60 * 60;

export async function readAnalyticsSession() {
  const token = (await cookies()).get(analyticsCookie)?.value;
  return token && sessionPattern.test(token) ? token : undefined;
}

export function analyticsToken() {
  return randomBytes(32).toString('base64url');
}

export async function setAnalyticsSession(token: string) {
  (await cookies()).set(analyticsCookie, token, sessionCookieOptions(lifetimeSeconds));
}

export async function clearAnalyticsSession() {
  (await cookies()).delete(analyticsCookie);
}
