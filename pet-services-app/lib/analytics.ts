// Anonymous usage tracking. Does nothing until NEXT_PUBLIC_API_URL is set.
const API = process.env.NEXT_PUBLIC_API_URL;

export type EventName =
  | 'page_view'
  | 'call_click'
  | 'route_click'
  | 'share_click'
  | 'favorite_add'
  | 'booking_click'
  | 'chat_start';

function sessionId(): string {
  const fresh = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
  try {
    const saved = sessionStorage.getItem('session-id') ?? fresh();
    sessionStorage.setItem('session-id', saved);
    return saved;
  } catch {
    return fresh();
  }
}

export function track(name: EventName, target?: string) {
  if (!API || typeof window === 'undefined') return;
  fetch(`${API}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, target, path: window.location.pathname, sessionId: sessionId() }),
    keepalive: true,
  }).catch(() => {});
}
