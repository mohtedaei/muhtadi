'use client';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '#biography', label: 'السيرة الذاتية' },
  { href: '#audio', label: 'الصوتيات' },
  { href: '#media', label: 'المرئيات والخطب' },
  { href: '#books', label: 'المؤلفات' },
  { href: '#gallery', label: 'المعرض' },
];

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleAskClick = () => {
    setMobileOpen(false);
    const el = document.getElementById('qa-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      const qaSection = document.getElementById('qa');
      qaSection?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4DEC9] bg-[#FBF9F5]/95 backdrop-blur-sm dark:border-[#28374B] dark:bg-[#0F1620]/95">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#"
          className="font-editorial text-lg font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5A] dark:text-[#F5F2EB] sm:text-xl"
        >
          الشيخ عبدالعظيم المهتدي البحراني
        </a>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-6 text-sm font-medium text-[#57534E] dark:text-[#B4BCC8] lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="border-b border-transparent py-1 transition-colors duration-150 hover:border-[#1B3B5A] hover:text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5A] dark:hover:border-[#D2A36A] dark:hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleAskClick}
            className="hidden cursor-pointer rounded-md bg-[#1B3B5A] px-4 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#142D46] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5A] focus-visible:ring-offset-2 dark:bg-[#4D88BD] dark:hover:bg-[#3A72A5] sm:inline-flex"
          >
            اسأل سماحته
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] text-[#1C1917] transition-colors hover:bg-[#F3EFE6] dark:border-[#28374B] dark:text-[#F5F2EB] dark:hover:bg-[#16202E] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E4DEC9] bg-[#FBF9F5] px-4 py-4 dark:border-[#28374B] dark:bg-[#0F1620] lg:hidden">
          <nav aria-label="قائمة الجوال" className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F3EFE6] dark:text-[#F5F2EB] dark:hover:bg-[#16202E]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleAskClick}
              className="mt-2 w-full cursor-pointer rounded-md bg-[#1B3B5A] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#142D46] dark:bg-[#4D88BD]"
            >
              اسأل سماحته
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
