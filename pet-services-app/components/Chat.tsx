'use client';

import { FormEvent, useEffect, useState } from 'react';
import { track } from '@/lib/analytics';

export default function Chat({ storageKey }: { storageKey: string }) {
  const [messages, setMessages] = useState<string[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
      if (Array.isArray(value)) setMessages(value);
    } catch {
      // ignore unreadable storage
    }
  }, [storageKey]);

  function send(event: FormEvent) {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    // Only the first message of a chat counts.
    if (messages.length === 0) track('chat_start');
    const next = [...messages, value];
    setMessages(next);
    setText('');
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // the message stays on screen only
    }
  }

  return (
    <div className="px-6 py-4">
      <p className="text-sm text-orange-800 bg-orange-50 rounded-lg p-3 mb-4">
        نسخه‌ی آزمایشی: پیام‌ها هنوز برای پزشک ارسال نمی‌شوند و فقط روی همین دستگاه می‌مانند.
      </p>
      <ul className="space-y-2 mb-4">
        {messages.map((m, i) => (
          <li key={i} className="bg-navy-700 text-white rounded-xl px-4 py-2 w-fit max-w-[80%] whitespace-pre-wrap break-words">
            {m}
          </li>
        ))}
      </ul>
      <form onSubmit={send} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="متن پیام"
          placeholder="پیام خود را بنویسید..."
          className="flex-1 min-w-0 border border-gray-200 rounded-xl px-4 py-3 outline-none"
        />
        <button type="submit" className="bg-orange-500 text-white rounded-xl px-5 font-medium">ثبت</button>
      </form>
    </div>
  );
}
