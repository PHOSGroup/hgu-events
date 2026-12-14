// events.humblegroupusa.com = index; <slug>.events.humblegroupusa.com = one show. Pure — unit-tested.
export function slugFromHost(hostHeader: string | null | undefined, rootDomain: string): string | null {
  const host = (hostHeader ?? '').toLowerCase().split(':')[0].trim();
  const root = rootDomain.toLowerCase();
  if (!host || host === root || !host.endsWith(`.${root}`)) return null;
  const label = host.slice(0, -(root.length + 1));
  return /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/.test(label) ? label : null;   // one label only: "a.b" is not a show
}

export function isPastEvent(startDate: string, endDate: string | null, today: string): boolean {
  return (endDate || startDate) < today;
}

const fmt = (d: string, opts: Intl.DateTimeFormatOptions) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', ...opts });
export function dateRange(start: string, end: string | null): string {
  if (!end || end === start) return fmt(start, { month: 'long', day: 'numeric', year: 'numeric' });
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  return sameMonth ? `${fmt(start, { month: 'long', day: 'numeric' })}–${fmt(end, { day: 'numeric' })}, ${end.slice(0, 4)}` : `${fmt(start, { month: 'short', day: 'numeric' })} – ${fmt(end, { month: 'short', day: 'numeric', year: 'numeric' })}`;
}
