import { listEvents, rootDomain } from '@/lib/core';
import { slugFromHost } from '@/lib/host';

export const runtime = 'nodejs';

// Caddy's on-demand-TLS "ask" endpoint: a certificate is only issued for the index host or a PUBLISHED show's subdomain,
// so nobody can make the server request certificates for arbitrary names. Reachable on the internal network only.
export async function GET(request: Request) {
  const domain = new URL(request.url).searchParams.get('domain')?.toLowerCase() ?? '';
  const root = rootDomain();
  if (domain === root) return new Response('ok');
  const slug = slugFromHost(domain, root);
  if (!slug) return new Response('no', { status: 404 });
  try { return (await listEvents()).some(e => e.slug === slug) ? new Response('ok') : new Response('no', { status: 404 }); }
  catch { return new Response('unavailable', { status: 503 }); }
}
