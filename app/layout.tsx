import type { Metadata } from 'next';
import { Amiri, IBM_Plex_Sans_Arabic } from 'next/font/google';
import './globals.css';

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-amiri',
  display: 'swap',
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-plex-arabic',
  display: 'swap',
});

export const metadata: Metadata = {
  referrer: 'no-referrer',
  title: 'سماحة العلامة الشيخ عبدالعظيم المهتدي البحراني | الأرشيف العلمي والتبليغي',
  description:
    'المكتبة العلمية والتبليغية الشاملة لسماحة العلامة الشيخ عبدالعظيم المهتدي البحراني: السيرة الذاتية، صوتيات صوت الشيعة، مرئيات يوتيوب، خطب الجمعة، المؤلفات، المعرض، والسؤال والجواب.',
  openGraph: {
    title: 'سماحة العلامة الشيخ عبدالعظيم المهتدي البحراني | الأرشيف العلمي والتبليغي',
    description:
      'المكتبة العلمية والتبليغية الشاملة لسماحة العلامة الشيخ عبدالعظيم المهتدي البحراني: السيرة الذاتية، الصوتيات، المرئيات، خطب الجمعة، المؤلفات، والسؤال والجواب.',
    type: 'website',
    locale: 'ar_BH',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'سماحة العلامة الشيخ عبدالعظيم المهتدي البحراني',
    description:
      'المكتبة العلمية والتبليغية الشاملة لسماحة العلامة الشيخ عبدالعظيم المهتدي البحراني.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className={`${amiri.variable} ${ibmPlexArabic.variable}`}>
      <body
        className="min-h-screen bg-[#0C1B2A] text-[#F8F4EC] antialiased selection:bg-[#C89B54]/25 selection:text-[#F8F4EC]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
