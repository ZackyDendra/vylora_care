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
  const showHomeBell = pathname === '/';

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.error('Service Worker registration failed:', err);
      });
    }
  }, []);

  return (
    <div
      className={`w-full max-w-[430px] min-h-screen shadow-xl relative flex flex-col justify-between overflow-x-hidden ${
        isStandalonePage
          ? 'pb-6'
          : "pb-24 has-[[data-education-modal-open='true']]:pb-0"
      }`}
      style={{
        backgroundImage: `
          radial-gradient(circle at 12% 6%, rgba(244, 182, 204, 0.42), transparent 42%),
          radial-gradient(circle at 92% 14%, rgba(233, 213, 255, 0.32), transparent 38%),
          radial-gradient(circle at 50% 100%, rgba(251, 207, 232, 0.35), transparent 48%),
          linear-gradient(180deg, #FFF9FB 0%, #FDF2F6 52%, #F5EFF8 100%)
        `,
      }}
    >
      {showHomeBell && (
        <div className="pointer-events-none absolute top-4 right-4 z-30">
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