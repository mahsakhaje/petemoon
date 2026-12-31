'use client';

import { FormEvent, useState } from 'react';
import { LocateFixed, Plus, Trash2 } from 'lucide-react';
import { Area, AREAS, currentPosition, savedAddresses, setArea, storeAddresses, useArea } from '@/lib/location';
import MapPicker from './MapPicker';
import { field, primary, Sheet } from './ui';

/** Where distances are measured from: the device position, a saved address or a neighbourhood. */
export default function LocationSheet({ onClose }: { onClose: () => void }) {
  const area = useArea();
  const [saved, setSaved] = useState(savedAddresses);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [point, setPoint] = useState({ lat: area.lat, lng: area.lng });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const choose = (next: Area) => {
    setArea(next);
    onClose();
  };

  async function locate(then: (p: { lat: number; lng: number }) => void) {
    setBusy(true);
    setMessage('');
    try {
      then(await currentPosition());
    } catch (error) {
      setMessage((error as Error).message);
    }
    setBusy(false);
  }

  function keep(list: Area[]) {
    storeAddresses(list);
    setSaved(list);
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const address = { name: title.trim(), ...point };
    keep([address, ...saved.filter((a) => a.name !== address.name)].slice(0, 10));
    choose(address);
  }

  const row = 'w-full text-right py-2';
  const gps = 'flex items-center gap-2 font-bold text-brand-600 py-2 disabled:opacity-50';

  return (
    <Sheet title={adding ? 'افزودن آدرس' : 'موقعیت شما'} onClose={onClose}>
      <button type="button" disabled={busy} className={gps}
        onClick={() => locate((p) => (adding ? setPoint(p) : choose({ name: 'موقعیت من', ...p })))}>
        <LocateFixed size={18} /> {busy ? 'در حال پیدا کردن…' : 'استفاده از موقعیت من'}
      </button>
      {message && <p role="alert" className="text-sm text-coral-700">{message}</p>}

      {adding ? (
        <form onSubmit={save} className="space-y-3">
          <MapPicker center={point} onMove={setPoint} />
          <p className="text-xs text-ink-faint">نقشه را جابه‌جا کنید تا نشانگر روی محل شما بیفتد.</p>
          <input required maxLength={40} value={title} onChange={(e) => setTitle(e.target.value)} aria-label="نام آدرس" placeholder="نام آدرس، مثلاً خانه" className={field} />
          <button className={primary}>ذخیره‌ی آدرس</button>
          <button type="button" onClick={() => setAdding(false)} className="w-full text-sm text-ink-faint">برگشت</button>
        </form>
      ) : (
        <>
          <button type="button" onClick={() => { setPoint({ lat: area.lat, lng: area.lng }); setAdding(true); }} className={gps}>
            <Plus size={18} /> افزودن آدرس
          </button>
          {saved.length > 0 && (
            <section>
              <h3 className="text-xs text-ink-faint">آدرس‌های من</h3>
              {saved.map((a) => (
                <div key={a.name} className="flex items-center gap-2 border-t border-gray-100">
                  <button type="button" onClick={() => choose(a)} className={row}>{a.name}</button>
                  <button type="button" aria-label={`حذف آدرس ${a.name}`} onClick={() => keep(saved.filter((x) => x.name !== a.name))} className="text-ink-faint p-2">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </section>
          )}
          <section>
            <h3 className="text-xs text-ink-faint">محله‌ها</h3>
            {AREAS.map((a) => (
              <button key={a.name} type="button" onClick={() => choose(a)} className={`${row} border-t border-gray-100`}>{a.name}</button>
            ))}
          </section>
        </>
      )}
    </Sheet>
  );
}
