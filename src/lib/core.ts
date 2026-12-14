import 'server-only';

// Server-side client for HGU-CORE's public events API. The secret never reaches the browser.
export interface EventSummary { slug: string; name: string; tagline: string | null; type: string; venue: string | null; city: string | null; state: string | null; startDate: string; endDate: string | null; logoUrl: string | null }
export interface EventProduct { sku: string; brand: string; name: string; sampleable: boolean }
export interface EventDetail extends EventSummary {
  description: string | null; boothNumber: string | null; mapUrl: string | null; mapPin: { x: number; y: number } | null;
  calendarUrl: string | null; organizerUrl: string | null;
  brands: Array<{ code: string; label: string }>; products: EventProduct[];
  assets: Array<{ id: string; kind: string; label: string; url: string }>;
}

export const rootDomain = () => process.env.EVENTS_ROOT_DOMAIN || 'events.humblegroupusa.com';

function config() {
  const base = process.env.CORE_API_URL?.replace(/\/+$/, ''), key = process.env.EVENTS_PUBLIC_API_SECRET;
  if (!base || !key) throw new Error('CORE_API_URL and EVENTS_PUBLIC_API_SECRET must be set');
  return { base, key };
}

async function get<T>(path: string): Promise<T | null> {
  const { base, key } = config();
  const res = await fetch(`${base}${path}`, { headers: { 'x-events-key': key }, next: { revalidate: 60 } });   // edits in CORE show up within a minute
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`CORE ${path} responded ${res.status}`);
  return (await res.json()) as T;
}

export async function listEvents(): Promise<EventSummary[]> {
  return (await get<{ events: EventSummary[] }>('/api/public/events'))?.events ?? [];
}
export async function getEvent(slug: string): Promise<EventDetail | null> {
  return (await get<{ event: EventDetail }>(`/api/public/events/${encodeURIComponent(slug)}`))?.event ?? null;
}
export async function submitRequest(slug: string, body: unknown): Promise<{ status: number; data: unknown }> {
  const { base, key } = config();
  const res = await fetch(`${base}/api/public/events/${encodeURIComponent(slug)}/requests`, {
    method: 'POST', headers: { 'x-events-key': key, 'content-type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store',
  });
  return { status: res.status, data: await res.json().catch(() => null) };
}
