import type { Metadata } from 'next';
import { TopBar } from '@/components/ui';

export const metadata: Metadata = { title: 'قوانین استفاده', alternates: { canonical: '/terms' } };

// DRAFT: the operator must complete the bracketed parts and have this checked before release.
const sections: [string, string][] = [
  ['نقش پت‌مون', 'پت‌مون رابط بین صاحبان حیوانات و مراکز است. خدمت را خود مرکز ارائه می‌دهد و مسئول کیفیت آن است.'],
  ['رزرو و پرداخت', 'رزرو پس از تأیید مرکز قطعی می‌شود. پرداخت حضوری و در مرکز انجام می‌شود. اگر نمی‌توانید مراجعه کنید، رزرو را لغو کنید.'],
  ['مطالب و پرسش‌های پزشکی', 'مقاله‌ها و پرسش‌وپاسخ (حتی پاسخ متخصص) جای معاینه و تشخیص دامپزشک نیستند. در نشانه‌های اورژانسی مثل تنگی نفس، تشنج، خونریزی شدید یا بلعیدن ماده‌ی سمی، فوراً به کلینیک مراجعه کنید.'],
  ['نظرها', 'نظر باید بر اساس تجربه‌ی واقعی و محترمانه باشد. نظر توهین‌آمیز یا نادرست ممکن است پنهان شود.'],
  ['تماس', '[نام صاحب کسب‌وکار و راه تماس]'],
];

export default function Page() {
  return (
    <div>
      <TopBar title="قوانین استفاده" />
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
