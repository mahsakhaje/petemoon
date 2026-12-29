import Link from 'next/link';
import { clinics } from '@/data/mockData';

export default function OnlineVisitPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-navy-700 to-navy-900 text-white px-6 py-6">
        <Link href="/" className="text-sm text-navy-100">بازگشت</Link>
        <h1 className="text-xl font-bold mt-2">ویزیت آنلاین</h1>
      </div>

      <div className="px-6 py-6 space-y-3">
        <p className="text-sm text-red-700 bg-red-50 rounded-lg p-3">
          در موارد اورژانسی منتظر گفت‌وگوی آنلاین نمانید و با کلینیک تماس بگیرید.
        </p>
        {clinics.flatMap((clinic) =>
          clinic.doctors.map((doctor, index) => (
            <div key={`${clinic.id}-${index}`} className="bg-white rounded-xl shadow-sm p-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-gray-800">{doctor}</p>
                <p className="text-sm text-gray-600">{clinic.name}</p>
              </div>
              <Link
                href={`/online-visit/chat/${clinic.id}/${index}`}
                className="flex-shrink-0 bg-orange-500 text-white rounded-xl px-4 py-2 text-sm font-medium"
              >
                شروع گفت‌وگو
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
