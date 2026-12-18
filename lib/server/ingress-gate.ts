// Per-process bulkhead: bounded, independent slots for costly public requests.
// Distributed limits and credit reservations in the backend remain authoritative.
export function createIngressGate(limit: number) {
  if (!Number.isSafeInteger(limit) || limit < 1) throw Error('INVALID_INGRESS_LIMIT');
  let active = 0;
  return async function guarded(action: () => Promise<Response>): Promise<Response> {
    if (active >= limit) return Response.json({ code: 'SERVICE_BUSY', status: 'unavailable' }, {
      status: 429, headers: { 'Cache-Control': 'no-store', 'Retry-After': '15', 'Referrer-Policy': 'no-referrer' },
    });
    active++;
    try { return await action(); }
    finally { active--; }
  };
}
