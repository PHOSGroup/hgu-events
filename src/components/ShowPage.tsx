import type { EventDetail } from '@/lib/core';
import { dateRange } from '@/lib/host';
import { MapView } from './MapView';
import { RequestForm } from './RequestForm';

// Only Google Calendar appointment pages are embedded; any other calendar link is shown as a button instead.
const embeddable = (url: string | null) => Boolean(url && /^https:\/\/calendar\.google\.com\//.test(url));

export function ShowPage({ event: e, past, root }: { event: EventDetail; past: boolean; root: string }) {
  const where = [e.venue, [e.city, e.state].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
  return <>
    <div className="top"><div className="wrap"><a href={`https://${root}`} style={{ textDecoration: 'none' }}><strong>Humble Group USA</strong></a><a className="small" href={`https://${root}`}>All events</a></div></div>
    <main className="wrap">
      {e.logoUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img className="logo" src={e.logoUrl} alt={`${e.name} logo`} style={{ marginBottom: 14 }} />}
      <h1>{e.name}</h1>
      <p className="mid">{dateRange(e.startDate, e.endDate)}{where ? ` · ${where}` : ''}</p>
      {e.boothNumber && <p style={{ marginTop: 8 }}><span className="chip"><strong>Booth {e.boothNumber}</strong></span></p>}
      {e.tagline && <p style={{ marginTop: 12, fontSize: '1.1rem' }}>{e.tagline}</p>}
      {past && <div className="card"><strong>This event has ended.</strong> <span className="mid">Thank you to everyone who stopped by. See what&apos;s next at <a href={`https://${root}`}>{root}</a>.</span></div>}
      {e.description && <div className="card"><p style={{ whiteSpace: 'pre-line' }}>{e.description}</p></div>}

      {e.mapUrl && <div className="card"><h2>Find us</h2><MapView mapUrl={e.mapUrl} pin={e.mapPin} booth={e.boothNumber} /></div>}

      {e.products.length > 0 && <div className="card"><h2>What we&apos;re showing</h2>
        <div className="chips" style={{ marginBottom: 12 }}>{e.brands.map(b => <span key={b.code} className="chip"><strong>{b.label}</strong></span>)}</div>
        <ul style={{ paddingLeft: 18 }}>{e.products.map(p => <li key={p.sku}>{p.name}</li>)}</ul></div>}

      {e.assets.length > 0 && <div className="card"><h2>Downloads</h2>
        <ul style={{ paddingLeft: 18 }}>{e.assets.map(a => <li key={a.id}><a href={a.url} target="_blank" rel="noopener noreferrer">{a.label}</a></li>)}</ul></div>}

      {!past && e.calendarUrl && <div className="card"><h2>Book a meeting</h2>
        {embeddable(e.calendarUrl)
          ? <iframe src={e.calendarUrl} title="Book a meeting" style={{ width: '100%', height: 640, border: 0 }} loading="lazy" />
          : <a className="btn" href={e.calendarUrl} target="_blank" rel="noopener noreferrer">Choose a time</a>}
        {e.organizerUrl && <p className="small mid" style={{ marginTop: 10 }}>Prefer the show&apos;s own meeting tool? <a href={e.organizerUrl} target="_blank" rel="noopener noreferrer">Open the exhibitor page</a>.</p>}</div>}

      {!past && <div className="card"><h2>Request samples or information</h2><RequestForm products={e.products.filter(p => p.sampleable)} hasAssets={e.assets.length > 0} /></div>}
    </main>
  </>;
}
