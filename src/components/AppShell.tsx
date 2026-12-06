'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import BottomNav from '@/components/BottomNav';
import NotificationBell from '@/components/NotificationBell';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStandalonePage =
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/privacy-policy';

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.error('Service Worker registration failed:', err);
      });
    }
  }, []);

  return (
    <div
      className={`w-full max-w-[430px] bg-gradient-to-b from-[#FDF2F6] via-[#FAF6F8] to-[#F3EFF6] min-h-screen shadow-xl relative flex flex-col justify-between ${
        isStandalonePage
          ? 'pb-6'
          : "pb-24 has-[[data-education-modal-open='true']]:pb-0"
      }`}
    >
      {!isStandalonePage && (
        <div className="pointer-events-none fixed top-4 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 flex justify-end pr-4">
          <div className="pointer-events-auto">
            <NotificationBell />
          </div>
        </div>
      )}

      <main className="flex-1 overflow-y-auto">{children}</main>

      {!isStandalonePage && <BottomNav />}
    </div>
  );
}