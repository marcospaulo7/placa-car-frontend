export function publicIndexingOrigin(env: Readonly<Record<string, string | undefined>> = process.env): URL | null {
  if (env.PUBLIC_INDEXING_ENABLED !== 'true') return null;
  try {
    const value = env.APP_BASE_URL;
    if (!value?.startsWith('https://')) return null;
    const origin = new URL(value);
    return origin.origin === value || origin.origin + '/' === value ? origin : null;
  } catch {
    return null;
  }
}

export const publicIndexablePaths = ['/', '/guia/compra-veiculo-usado'] as const;
export type PublicIndexablePath = typeof publicIndexablePaths[number];

export function publicCanonical(path: string, env: Readonly<Record<string, string | undefined>> = process.env): URL | null {
  if (!publicIndexablePaths.some(allowed => allowed === path)) return null;
  const origin = publicIndexingOrigin(env);
  return origin ? new URL(path, origin) : null;
}
