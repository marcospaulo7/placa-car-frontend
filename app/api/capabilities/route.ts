import { GET as getVehiclePreview } from '../vehicle-preview/route';

const unavailable = { available: false, reason: 'temporarily_unavailable' } as const;

export async function GET() {
  const preview = await getVehiclePreview();
  const { enabled } = await preview.json();
  return Response.json({
    freePreview: preview.ok && enabled === true ? { available: true } : unavailable,
    technicalReport: unavailable,
    fullReport: unavailable,
  }, { headers: { 'Cache-Control': 'no-store' } });
}
