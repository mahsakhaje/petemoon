import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/vazirmatn';
import './globals.css';
import PageViews from '@/components/PageViews';
import BottomNav from '@/components/BottomNav';
import { IS_STAGING, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} | کلینیک، پانسیون و مربی حیوانات خانگی`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: { siteName: SITE_NAME, locale: 'fa_IR', type: 'website' },
  ...(IS_STAGING ? { robots: { index: false, follow: false } } : {}),
};
export const viewport: Viewport = { themeColor: '#32b3a8' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <div className="max-w-md mx-auto bg-canvas min-h-screen">
          {IS_STAGING && <p role="status" className="bg-amber-300 py-1 text-center text-xs font-bold text-black">محیط آزمایشی</p>}
          <PageViews />
          {children}
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
