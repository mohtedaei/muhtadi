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
      document.getElementById('qa')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#C89B54]/25 bg-[#0A1622]/95 text-[#F6F1E6] backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-3 sm:gap-8 sm:px-6 sm:py-3.5">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#"
          className="font-editorial min-w-0 truncate text-base font-bold tracking-tight text-[#F8F4EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] sm:text-xl"
        >
          الشيخ عبدالعظيم المهتدي البحراني
        </a>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-6 text-sm font-medium text-[#D5CEC0] lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="border-b border-transparent py-1 transition-colors duration-150 hover:border-[#C89B54] hover:text-[#F8F4EC] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleAskClick}
            className="hidden cursor-pointer rounded-md bg-[#C89B54] px-4 py-2 text-xs font-semibold text-[#0A1622] transition-colors duration-150 hover:bg-[#D9B06D] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A1622] sm:inline-flex"
          >
            اسأل سماحته
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#C89B54]/30 text-[#F6F1E6] transition-colors hover:bg-[#13283D] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#C89B54]/20 bg-[#0A1622] px-4 py-4 lg:hidden">
          <nav aria-label="قائمة الجوال" className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-[#F6F1E6] transition-colors hover:bg-[#13283D]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleAskClick}
              className="mt-2 w-full cursor-pointer rounded-md bg-[#C89B54] px-4 py-2.5 text-sm font-semibold text-[#0A1622] transition-colors hover:bg-[#D9B06D]"
            >
              اسأل سماحته
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
