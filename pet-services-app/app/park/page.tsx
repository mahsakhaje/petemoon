import Header from '@/components/Header';
import ParkList from '@/components/ParkList';

export default function ParksPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="پارک‌های پت‌فرندلی" />
      <div className="px-6 py-6">
        <ParkList />
      </div>
    </div>
  );
}
