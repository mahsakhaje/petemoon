import Link from 'next/link';
import ClinicList from '@/components/ClinicList';

export default function ClinicsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-navy-700 to-navy-900 text-white px-6 py-6 sticky top-0 z-10">
        <div className="flex items-center mb-4">
          <Link href="/" className="ml-4">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-xl font-bold">کلینیک‌های دامپزشکی</h1>
        </div>
      </div>

      <ClinicList />
    </div>
  );
}
