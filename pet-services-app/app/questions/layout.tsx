import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'پرسش و پاسخ', robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
