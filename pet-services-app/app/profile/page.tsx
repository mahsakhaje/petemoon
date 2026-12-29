'use client';

import Link from 'next/link';
import Account from '@/components/Account';
import FavoritesCount from '@/components/FavoritesCount';

export default function ProfilePage() {
  const menuItems = [
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
      label: 'علاقه‌مندی‌ها',
      link: '/favorites',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-navy-700 to-navy-900 text-white px-6 py-6">
        <h1 className="text-xl font-bold">پروفایل</h1>
      </div>

      <Account />

      {/* Menu Items */}
      <div className="px-6 pb-6">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {menuItems.map((item, index) => (
            <Link key={index} href={item.link}>
              <div className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors border-b last:border-b-0">
                <div className="flex items-center">
                  <div className="text-gray-600 ml-4">{item.icon}</div>
                  <span className="text-gray-800 font-medium">{item.label}</span>
                </div>
                <div className="flex items-center">
                  {item.link === '/favorites' && <FavoritesCount />}
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Version */}
        <p className="text-center text-gray-400 text-xs mt-4">نسخه 1.0.0</p>
      </div>
    </div>
  );
}
