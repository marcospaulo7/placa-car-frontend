// Keep the frontend routable while the lookup service is unavailable.
export function GET() {
  return Response.json({ status: 'ready' }, { headers: { 'Cache-Control': 'no-store' } });
}
