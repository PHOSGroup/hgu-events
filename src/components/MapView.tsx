'use client';

import { useState } from 'react';

// Floor plan with our booth pin; "Zoom to our booth" scales the image around the pin.
export function MapView({ mapUrl, pin, booth }: { mapUrl: string; pin: { x: number; y: number } | null; booth: string | null }) {
  const [zoomed, setZoomed] = useState(false);
  return <div>
    <div className="map">
      <div style={{ transform: zoomed && pin ? 'scale(2.6)' : 'none', transformOrigin: pin ? `${pin.x}% ${pin.y}%` : 'center', transition: 'transform .35s ease', position: 'relative' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mapUrl} alt={`Floor plan${booth ? ` — we are at booth ${booth}` : ''}`} style={{ display: 'block', width: '100%' }} />
        {pin && <span className="pin" aria-label="Our booth" style={{ left: `${pin.x}%`, top: `${pin.y}%` }} />}
      </div>
    </div>
    {pin && <p style={{ marginTop: 10 }}><button type="button" className="btn alt" onClick={() => setZoomed(z => !z)}>{zoomed ? 'Show full floor plan' : 'Zoom to our booth'}</button></p>}
  </div>;
}
