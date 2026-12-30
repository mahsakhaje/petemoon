import { useEffect, useState } from 'react';

/** Persian and Arabic digits become 0-9; anything else is dropped. */
export const digitsOnly = (value: string) =>
  value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/\D/g, '');

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

/** Seconds left until another code may be asked for. It counts from a deadline, so it stays right in a background tab. */
export function useCountdown() {
  const [deadline, setDeadline] = useState(0);
  const [left, setLeft] = useState(0);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [deadline]);
  const start = (seconds: number) => {
    setLeft(seconds);
    setDeadline(Date.now() + seconds * 1000);
  };
  return [left, start] as const;
}

/** Reads the code from the SMS where the browser can (Chrome on Android). Elsewhere the keyboard suggests it. */
export function useWebOtp(active: boolean, onCode: (code: string) => void) {
  useEffect(() => {
    if (!active || !('OTPCredential' in window)) return;
    const abort = new AbortController();
    navigator.credentials
      .get({ otp: { transport: ['sms'] }, signal: abort.signal } as CredentialRequestOptions)
      .then((credential) => {
        const code = (credential as unknown as { code?: string } | null)?.code;
        if (code) onCode(code);
      })
      .catch(() => {});
    return () => abort.abort();
  }, [active, onCode]);
}
