export function isTrustedOrigin(
  origin: string | null,
  env: Readonly<Record<string, string | undefined>> = process.env,
): boolean {
  const railwayDomain = env.RAILWAY_PUBLIC_DOMAIN;
  const configured = env.APP_BASE_URL ||
    (railwayDomain && /^[a-z0-9-]+\.up\.railway\.app$/.test(railwayDomain)
      ? 'https://' + railwayDomain : undefined);
  if (!origin || !configured) return false;
  try {
    const url = new URL(configured);
    const canonical = url.origin;
    const localDev = env.NODE_ENV !== 'production' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    return (url.protocol === 'https:' || (localDev && url.protocol === 'http:')) &&
      (configured === canonical || configured === canonical + '/') &&
      origin === canonical;
  } catch {
    return false;
  }
}
