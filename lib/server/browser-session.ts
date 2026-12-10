import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';

export const emailCookie = 'placa_email_session';
export const sessionPattern = /^[A-Za-z0-9_-]{43}$/;

export function sessionCookieOptions(maxAge: number) {
  return { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/', maxAge };
}

export async function browserSession(maxAge = 30 * 86400) {
  const jar = await cookies();
  const existing = jar.get('placa_session')?.value;
  if (existing && sessionPattern.test(existing)) return existing;
  const session = randomBytes(32).toString('base64url');
  jar.set('placa_session', session, sessionCookieOptions(maxAge));
  return session;
}
