export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const base = process.env.SERVICE_URL;
    if (!base) throw new Error('Missing service configuration');
    const response = await fetch(new URL('/api/ready',base),{cache:'no-store',signal:AbortSignal.timeout(5000)});
    if (!response.ok) throw new Error('Backend unavailable');
    const body = await response.json();
    if (body.status !== 'ready') throw new Error('Backend not ready');
    return Response.json({status:'ready'});
  } catch { return Response.json({status:'not_ready'},{status:503}); }
}
