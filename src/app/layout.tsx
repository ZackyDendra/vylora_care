import './globals.css';
import AppShell from '@/components/AppShell';

export const metadata = {
  title: 'Vylora Care',
  description: 'Your Health, Your Care, Your Confidence.',
  manifest: '/manifest.json',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="bg-gray-100 flex justify-center min-h-screen font-sans text-slate-700">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}