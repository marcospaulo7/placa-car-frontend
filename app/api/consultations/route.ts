export async function POST(request: Request) {
  if (!process.env.SERVICE_URL) return Response.json({code:'SERVICE_UNAVAILABLE'}, {status:503});
  try {
    const body = await request.json();
    if (typeof body.plate !== 'string' || body.plate.length > 12) return Response.json({code:'INVALID_PLATE'}, {status:400});
    const response = await fetch(new URL('/api/v1/consultations',process.env.SERVICE_URL), {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({plate:body.plate}),signal:AbortSignal.timeout(5000),cache:'no-store'});
    return Response.json(await response.json(),{status:response.status});
  } catch { return Response.json({code:'SERVICE_UNAVAILABLE'}, {status:503}); }
}
