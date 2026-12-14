import { headers } from 'next/headers';
import { rootDomain, submitRequest } from '@/lib/core';
import { slugFromHost } from '@/lib/host';
import { allow } from '@/lib/rate-limit';

export const runtime = 'nodejs';

// Browser -> here -> CORE. The CORE secret stays on the server; abuse is limited here (per IP) and again in CORE.
export async function POST(request: Request) {
  const h = await headers();
  const slug = slugFromHost(h.get('host'), rootDomain());
  if (!slug) return Response.json({ ok: false, error: 'Not found' }, { status: 404 });
  const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  if (!allow(`req:${ip}`, 5, 10 * 60_000)) return Response.json({ ok: false, error: 'Too many requests — please try again in a few minutes.' }, { status: 429 });

  const raw = await request.text();
  if (raw.length > 20_000) return Response.json({ ok: false, error: 'Request too large' }, { status: 413 });
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw) as Record<string, unknown>; } catch { return Response.json({ ok: false, error: 'Invalid request' }, { status: 400 }); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return Response.json({ ok: false, error: 'Invalid request' }, { status: 400 });

  const { website, ...rest } = body;                       // honeypot: real people leave it empty
  if (typeof website === 'string' && website.trim()) return Response.json({ ok: true, reference: null });   // pretend success, send nothing

  try {
    const { status, data } = await submitRequest(slug, rest);
    const d = (data && typeof data === 'object' ? data : {}) as { ok?: boolean; error?: unknown; reference?: unknown };
    if (status === 200 && d.ok) return Response.json({ ok: true, reference: typeof d.reference === 'string' ? d.reference : null });
    if ([400, 404, 422, 429].includes(status) && typeof d.error === 'string') return Response.json({ ok: false, error: d.error }, { status });
    return Response.json({ ok: false, error: 'We could not take your request right now. Please try again later.' }, { status: 502 });
  } catch {
    return Response.json({ ok: false, error: 'We could not take your request right now. Please try again later.' }, { status: 502 });
  }
}
