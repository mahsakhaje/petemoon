'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import type { Map } from 'leaflet';

/** A map with a fixed pin in the middle: the user moves the map under it. */
export default function MapPicker({ center, onMove }: { center: { lat: number; lng: number }; onMove: (p: { lat: number; lng: number }) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<Map | null>(null);
  const report = useRef(onMove);
  report.current = onMove;

  useEffect(() => {
    let gone = false;
    import('leaflet').then((L) => {
      if (gone || !box.current) return;
      const m = L.map(box.current).setView([center.lat, center.lng], 15);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
      m.on('moveend', () => {
        const c = m.getCenter();
        report.current({ lat: c.lat, lng: c.lng });
      });
      map.current = m;
    });
    return () => {
      gone = true;
      map.current?.remove();
      map.current = null;
    };
    // The map is created once; later changes of center are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const c = m.getCenter();
    if (Math.abs(c.lat - center.lat) > 1e-6 || Math.abs(c.lng - center.lng) > 1e-6) m.setView([center.lat, center.lng], 16);
  }, [center.lat, center.lng]);

  return (
    <div className="relative h-64 rounded-2xl overflow-hidden" dir="ltr">
      <div ref={box} className="w-full h-full" />
      <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full text-3xl z-[500]">📍</span>
    </div>
  );
}
