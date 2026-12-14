'use client';

import { useState } from 'react';
import type { EventProduct } from '@/lib/core';

type Kind = 'SAMPLE' | 'BROCHURE' | 'INFO';
const LABEL: Record<Kind, string> = { SAMPLE: 'Request samples', BROCHURE: 'Send me brochures', INFO: 'Ask a question' };

export function RequestForm({ products, hasAssets }: { products: EventProduct[]; hasAssets: boolean }) {
  const kinds = (Object.keys(LABEL) as Kind[]).filter(k => (k !== 'SAMPLE' || products.length > 0) && (k !== 'BROCHURE' || hasAssets || true));
  const [kind, setKind] = useState<Kind>(kinds[0]);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [state, setState] = useState<{ busy: boolean; error: string; done: string }>({ busy: false, error: '', done: '' });
  const [requestId] = useState(() => crypto.randomUUID());   // a double-click or retry is the same request

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) ?? '').trim();
    const lines = Object.entries(qty).filter(([, n]) => n > 0).map(([sku, quantity]) => ({ sku, quantity }));
    if (kind === 'SAMPLE' && !lines.length) { setState({ busy: false, error: 'Choose at least one product.', done: '' }); return; }
    const body: Record<string, unknown> = {
      requestId, kind, firstName: v('firstName'), lastName: v('lastName'), company: v('company'), title: v('title') || undefined,
      email: v('email'), phone: v('phone') || undefined, message: v('message') || undefined, website: v('website'),
    };
    if (kind === 'SAMPLE') { body.lines = lines; body.address = { street1: v('street1'), street2: v('street2') || undefined, city: v('city'), state: v('state'), zip: v('zip') }; }
    setState({ busy: true, error: '', done: '' });
    try {
      const res = await fetch('/api/request', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => null) as { ok?: boolean; error?: string; reference?: string | null } | null;
      if (!res.ok || !data?.ok) { setState({ busy: false, error: data?.error || 'Something went wrong. Please try again or email us.', done: '' }); return; }
      setState({ busy: false, error: '', done: data.reference ? `Thank you! Your request ${data.reference} is in — we'll review it and ship your samples.` : "Thank you! We've received your request and will be in touch." });
    } catch { setState({ busy: false, error: 'Network problem. Please try again.', done: '' }); }
  }

  if (state.done) return <p className="ok" role="status"><strong>{state.done}</strong></p>;
  return <form onSubmit={submit} className="grid">
    <div className="chips">{kinds.map(k => <button key={k} type="button" className={`btn${k === kind ? '' : ' alt'}`} onClick={() => setKind(k)}>{LABEL[k]}</button>)}</div>
    <div className="grid two">
      <label>First name<input name="firstName" required maxLength={100} autoComplete="given-name" /></label>
      <label>Last name<input name="lastName" required maxLength={100} autoComplete="family-name" /></label>
      <label>Company<input name="company" required maxLength={200} autoComplete="organization" /></label>
      <label>Title<input name="title" maxLength={100} autoComplete="organization-title" /></label>
      <label>Email<input name="email" type="email" required maxLength={256} autoComplete="email" /></label>
      <label>Phone<input name="phone" type="tel" maxLength={50} autoComplete="tel" /></label>
    </div>
    {kind === 'SAMPLE' && <>
      <fieldset style={{ border: 0 }}><legend style={{ fontWeight: 600, fontSize: '.85rem' }}>Products (up to 6 each)</legend>
        {products.map(p => <label key={p.sku} style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 400, marginTop: 6 }}>
          <select aria-label={`Quantity of ${p.name}`} style={{ width: 70, marginTop: 0 }} value={qty[p.sku] ?? 0} onChange={e => setQty({ ...qty, [p.sku]: Number(e.target.value) })}>{[0, 1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}</select>{p.name}</label>)}</fieldset>
      <div className="grid two">
        <label>Street address<input name="street1" required maxLength={200} autoComplete="address-line1" /></label>
        <label>Suite / unit<input name="street2" maxLength={200} autoComplete="address-line2" /></label>
        <label>City<input name="city" required maxLength={100} autoComplete="address-level2" /></label>
        <div className="grid two"><label>State<input name="state" required maxLength={2} placeholder="CA" autoComplete="address-level1" /></label><label>ZIP<input name="zip" required maxLength={10} autoComplete="postal-code" /></label></div>
      </div>
      <p className="small mid">US addresses only. Samples ship after our team reviews the request.</p>
    </>}
    <label>Message<textarea name="message" rows={3} maxLength={1000} /></label>
    <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    {state.error && <p className="err" role="alert">{state.error}</p>}
    <div><button className="btn" disabled={state.busy}>{state.busy ? 'Sending…' : 'Send request'}</button></div>
  </form>;
}
