import type { Metadata } from 'next';
import { TopBar } from '@/components/ui';

export const metadata: Metadata = { title: 'حریم خصوصی', alternates: { canonical: '/privacy' } };

// DRAFT: the operator must complete the bracketed parts and have this checked before release.
const sections: [string, string][] = [
  ['چه اطلاعاتی نگه می‌داریم', 'شماره‌ی موبایل، نام، مشخصات حیوانات خانگی، یادآورها و وزن، پرونده‌ی واکسن و ویزیت، رزروها، نظرها، پیام‌های شما به دامپزشک و آمار استفاده از برنامه (صفحه‌های بازدیدشده و دکمه‌های زده‌شده، با یک شناسه‌ی تصادفی).'],
  ['موقعیت مکانی', 'موقعیت شما فقط برای نمایش فاصله تا مراکز و روی دستگاه خودتان استفاده می‌شود و به سرور فرستاده نمی‌شود.'],
  ['چه کسی می‌بیند', 'وقتی رزرو می‌کنید، آن مرکز نام و شماره‌ی شما را می‌بیند. اگر هنگام رزرو کلینیک حیوانی را انتخاب کنید، کلینیک نام و گونه‌ی او را می‌بیند و می‌تواند در پرونده‌اش بنویسد؛ هر مرکز فقط نوشته‌های خودش را می‌بیند. در پرسش از دامپزشک، کلینیک شماره‌ی شما را نمی‌بیند. اطلاعات شما فروخته نمی‌شود.'],
  ['حذف حساب', 'از صفحه‌ی پروفایل گزینه‌ی «حذف حساب» را بزنید. اطلاعات شخصی، حیوانات، نظرها و گفتگوها حذف می‌شوند. سابقه‌ی رزرو بدون نام و شماره نزد مرکز می‌ماند.'],
  ['تماس', 'برای پرسش یا درخواست حذف: [شماره یا ایمیل پشتیبانی]'],
];

export default function Page() {
  return (
    <div>
      <TopBar title="حریم خصوصی" />
      <div className="px-6 py-5 space-y-4 text-sm leading-7">
        {sections.map(([heading, text]) => (
          <section key={heading}>
            <h2 className="font-bold text-base">{heading}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
