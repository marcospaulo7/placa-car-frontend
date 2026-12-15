import { GET as getVehiclePreview } from '../vehicle-preview/route';

const headers = { 'Cache-Control': 'no-store' };
const unavailable = { available: false, reason: 'temporarily_unavailable' } as const;
const fallback = {
  commercialV2: null,
  freePreview: unavailable,
  technicalReport: unavailable,
  fullReport: unavailable,
};

function publicAvailability(value: unknown) {
  return value === true ? { available: true } : unavailable;
}

export async function GET() {
  const base = process.env.SERVICE_URL;
  if (!base) return Response.json(fallback, { headers });
  try {
    const [preview, upstream] = await Promise.all([
      getVehiclePreview(),
      fetch(new URL('/api/v1/capabilities', base), {
        cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(5000),
      }),
    ]);
    if (!upstream.ok) return Response.json(fallback, { headers });
    const [{ enabled, turnstileRequired, turnstileSiteKey }, capabilities] =
      await Promise.all([preview.json(), upstream.json()]);
    const commercialV2 = capabilities?.commercialV2;
    if (typeof commercialV2 !== 'boolean') return Response.json(fallback, { headers });
    const freePreview = capabilities.freePreview?.available === true && preview.ok && enabled === true &&
      turnstileRequired === true && typeof turnstileSiteKey === 'string' && turnstileSiteKey
      ? { available: true, turnstileSiteKey } : unavailable;
    return Response.json({
      commercialV2,
      freePreview,
      technicalReport: publicAvailability(commercialV2 && capabilities.technicalReport?.available),
      fullReport: publicAvailability(commercialV2 && capabilities.fullReport?.available),
    }, { headers });
  } catch {
    return Response.json(fallback, { headers });
  }
}
