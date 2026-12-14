import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { getEvent, listEvents, rootDomain } from '@/lib/core';
import { dateRange, isPastEvent, slugFromHost } from '@/lib/host';
import { ShowPage } from '@/components/ShowPage';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const root = rootDomain();
  const slug = slugFromHost((await headers()).get('host'), root);
  const today = new Date().toISOString().slice(0, 10);

  if (slug) {
    const event = await getEvent(slug);
    if (!event) notFound();
    return <ShowPage event={event} past={isPastEvent(event.startDate, event.endDate, today)} root={root} />;
  }

  const all = await listEvents();
  const upcoming = all.filter(e => !isPastEvent(e.startDate, e.endDate, today));
  const past = all.filter(e => isPastEvent(e.startDate, e.endDate, today)).reverse();
  const row = (e: (typeof all)[number]) => (
    <a key={e.slug} className="card" style={{ display: 'flex', gap: 16, alignItems: 'center', textDecoration: 'none', color: 'inherit' }} href={`https://${e.slug}.${root}`}>
      {e.logoUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img className="logo" src={e.logoUrl} alt="" />}
      <span>
        <strong style={{ fontSize: '1.1rem' }}>{e.name}</strong><br />
        <span className="mid">{dateRange(e.startDate, e.endDate)}{e.city ? ` · ${e.city}${e.state ? `, ${e.state}` : ''}` : ''}</span>
        {e.tagline && <><br /><span className="small mid">{e.tagline}</span></>}
      </span>
    </a>
  );
  return <>
    <div className="top"><div className="wrap"><strong>Humble Group USA</strong><a className="small" href="https://www.humblegroupusa.com">humblegroupusa.com</a></div></div>
    <main className="wrap">
      <h1>Meet us at the show</h1>
      <p className="mid">Book time, request samples and brochures, and find our booth.</p>
      <h2 style={{ marginTop: 28 }}>Upcoming</h2>
      {upcoming.length ? upcoming.map(row) : <p className="mid">New shows are added here as they are confirmed.</p>}
      {past.length > 0 && <><h2 style={{ marginTop: 28 }}>Past events</h2>{past.map(row)}</>}
    </main>
  </>;
}
