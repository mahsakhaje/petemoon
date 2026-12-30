import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/vazirmatn';
import './globals.css';
import PageViews from '@/components/PageViews';
import BottomNav from '@/components/BottomNav';

export const metadata: Metadata = {
  title: 'پت اپ - همراه صاحبان حیوانات خانگی',
  description: 'اپلیکیشن جامع برای صاحبان حیوانات خانگی',
};
export const viewport: Viewport = { themeColor: '#32b3a8' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <div className="max-w-md mx-auto bg-canvas min-h-screen">
          <PageViews />
          {children}
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
