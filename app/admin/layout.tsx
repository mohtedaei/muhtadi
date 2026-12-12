import type { Metadata } from 'next';
import { Cairo, Tajawal } from 'next/font/google';
import { FirestoreErrorBoundary } from '@/components/FirestoreErrorBoundary';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-cairo',
  display: 'swap',
});

const tajawal = Tajawal({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '700', '800'],
  variable: '--font-tajawal',
  display: 'swap',
});

export const metadata: Metadata = {
  referrer: 'no-referrer',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
  title: 'لوحة الإدارة الذكية | موقع العلامة الشيخ عبدالعظيم المهتدي البحراني',
  description:
    'لوحة تحكم إدارية متكاملة لإدارة المحتوى العلمي والصوتيات والمرئيات والمؤلفات والاستفسارات الواردة.',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      dir="rtl"
      className={`${cairo.variable} ${tajawal.variable} min-h-screen bg-[#F4F6F8] text-[#111827] antialiased`}
      style={{
        fontFamily: 'var(--font-cairo), var(--font-tajawal), system-ui, sans-serif',
      }}
    >
      <FirestoreErrorBoundary>{children}</FirestoreErrorBoundary>
    </div>
  );
}
