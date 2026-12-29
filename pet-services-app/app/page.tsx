import Link from 'next/link';
import ParkList from '@/components/ParkList';
import HomeProviders from '@/components/HomeProviders';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-navy-700 to-navy-900 text-white px-6 pt-8 pb-6">
        <h1 className="text-2xl font-bold mb-2">سلام! 🐕🐈</h1>
        <p className="text-navy-100">امروز چه کمکی می‌تونم بهتون بکنم؟</p>
      </div>

      {/* Search Bar */}
      <div className="px-6 -mt-6 mb-6">
        <div className="bg-white rounded-xl shadow-lg p-4 flex items-center">
          <svg className="w-5 h-5 text-gray-400 ml-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="جستجو در پارک‌ها، کلینیک‌ها و..."
            className="flex-1 outline-none text-gray-700"
          />
        </div>
      </div>

      {/* Online Visit */}
      <section className="px-6 mb-8">
        <Link href="/online-visit" className="block bg-orange-500 text-white rounded-xl p-5 hover:bg-orange-600">
          <h2 className="text-lg font-bold mb-1">ویزیت آنلاین</h2>
          <p className="text-sm text-orange-50">پزشک را انتخاب کنید و گفت‌وگو را شروع کنید</p>
          <span className="inline-block mt-3 bg-white text-orange-600 rounded-lg px-4 py-2 text-sm font-medium">
            شروع گفت‌وگو
          </span>
        </Link>
      </section>

      <HomeProviders type="CLINIC" title="کلینیک‌های دامپزشکی" />
      <HomeProviders type="SHOP" title="پت‌شاپ‌ها" />
      <HomeProviders type="BOARDING" title="پانسیون‌ها" />
      <HomeProviders type="TRAINER" title="مربی‌ها" />

      <section className="px-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">پارک‌های پت‌فرندلی</h2>
          <Link href="/park" className="text-orange-500 text-sm font-medium">مشاهده همه</Link>
        </div>
        <ParkList limit={2} />
      </section>
    </div>
  );
}
