export function publicIndexingOrigin(): URL | null {
  if (process.env.PUBLIC_INDEXING_ENABLED !== 'true') return null;
  try {
    const value = process.env.APP_BASE_URL;
    if (!value?.startsWith('https://')) return null;
    const origin = new URL(value);
    return origin.origin === value || origin.origin + '/' === value ? origin : null;
  } catch {
    return null;
  }
}
