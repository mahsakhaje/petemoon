import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/providers';

export const metadata: Metadata = {
  title: 'Pet Services Dashboard',
  description: 'مدیریت خدمات حیوانات خانگی',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body className="bg-neutral-50 text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-50">
        {process.env.NEXT_PUBLIC_APP_ENV === 'staging' && (
          <p role="status" className="bg-amber-300 py-1 text-center text-xs font-bold text-black">محیط آزمایشی</p>
        )}
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
