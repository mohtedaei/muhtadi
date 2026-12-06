'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDownLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { ARCHIVE_IMAGES } from '@/lib/scholar-data';
import { useScholar } from './ScholarProviders';

const SCHOLARLY_STATS = [
  { value: '١٩٦٠م / ١٣٧٩هـ', label: 'المولد في مدينة المحرق' },
  { value: '+١٠٠ مصنّف', label: 'في الفكر والتفسير والتراجم' },
  { value: '٥٠+ عاماً', label: 'في الحوزة والمنبر والتبليغ' },
  { value: '٤ حوزات', label: 'النجف وقم ومشهد والبحرين' },
];

const CURATED_QUOTES = [
  {
    text: '«الانتماء الصادق لمدرسة أهل البيت عليهم السلام تكليف أخلاقي وعلمي يُترجم بالصدق والأمانة وحسن التعايش وصيانة كرامة الإنسان.»',
    source: 'من كتاب: إن كنت شيعياً فهذه رسالتك',
  },
  {
    text: '«الاختلاف في الرأي أو الاجتهاد لا يبرر القطيعة أو التسقيط؛ فمدرسة القرآن علّمتنا أن نجادل بالتي هي أحسن وأن نجمع الكلمة على التقوى.»',
    source: 'من كتاب: الاختلاف وثقافة التعايش',
  },
  {
    text: '«إن شاب اليوم يحتاج إلى قدوة صادقة وأذن صاغية وبيئة تحترم عقله وتساؤلاته، لا إلى كثرة اللوم والانغلاق.»',
    source: 'من كتاب: ١٠٠ سؤال وجواب فيما يحتاجه الشباب',
  },
];

export default function HeroSection() {
  const { isDark, toggleTheme, setSearchOpen } = useScholar();
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeQuote = CURATED_QUOTES[quoteIdx];

  const handleCopyQuote = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(
        `${activeQuote.text} — الشيخ عبدالعظيم المهتدي البحراني`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section className="border-b border-[#E4DEC9] bg-[#FBF9F5] dark:border-[#28374B] dark:bg-[#0F1620]">
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:py-14">
        {/* Interactive Study Toolbar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DEC9] pb-4 dark:border-[#28374B]">
          <p className="text-xs font-medium text-[#8C6239] dark:text-[#D2A36A]">
            الأرشيف العلمي والتبليغي · المحرق — مملكة البحرين
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#E4DEC9] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EFE6] whitespace-nowrap shrink-0 dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#F5F2EB] dark:hover:bg-[#1A2636]"
            >
              <Search className="h-3.5 w-3.5 text-[#8C6239] dark:text-[#D2A36A]" />
              <span>بحث شامل في الأرشيف</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى وضع المطالعة الليلي'}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#E4DEC9] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EFE6] whitespace-nowrap shrink-0 dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#F5F2EB] dark:hover:bg-[#1A2636]"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#D2A36A]" />
                  <span>الوضع النهاري</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#1B3B5A]" />
                  <span>مطالعة ليلية</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Intro Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-7"
          >
            <div>
              <h1 className="font-editorial text-4xl font-bold leading-[1.3] text-[#1C1917] [text-wrap:balance] dark:text-[#F5F2EB] sm:text-5xl lg:text-[3.35rem]">
                سماحة العلامة الشيخ عبدالعظيم المهتدي البحراني
              </h1>

              <div className="my-6 h-px w-full bg-[#E4DEC9] dark:bg-[#28374B]" />

              <p className="max-w-2xl text-base leading-[1.85] text-[#57534E] dark:text-[#B4BCC8] sm:text-[17px]">
                عالم دين، ومؤلف، وخطيب منبري وباحث إسلامي بحريني. كرّس مسيرته العلمية
                الممتدة لأكثر من خمسة عقود بين حوزات النجف الأشرف وقم ومشهد والبحرين
                في التأليف المعرفي، وإحياء المنبر الحسيني وخطب الجمعة، وتأسيس المراكز
                القرآنية والعلمية.
              </p>

              {/* Interactive Wisdom Quote Switcher */}
              <div className="mt-6 border-y border-[#E4DEC9] py-4 dark:border-[#28374B]">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-[#8C6239] dark:text-[#D2A36A]">
                    مختارات من فكر سماحته
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCopyQuote}
                      aria-label="نسخ الاقتباس"
                      className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#E4DEC9] bg-white px-2 text-[11px] font-medium text-[#57534E] transition-colors hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#B4BCC8]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3 text-[#14532D] dark:text-emerald-400" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setQuoteIdx(
                          (prev) => (prev - 1 + CURATED_QUOTES.length) % CURATED_QUOTES.length
                        )
                      }
                      aria-label="الاقتباس السابق"
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#E4DEC9] bg-white text-[#1C1917] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#F5F2EB]"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setQuoteIdx((prev) => (prev + 1) % CURATED_QUOTES.length)
                      }
                      aria-label="الاقتباس التالي"
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#E4DEC9] bg-white text-[#1C1917] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#F5F2EB]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-2 min-h-[5.5rem]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={quoteIdx}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                    >
                      <blockquote className="font-editorial text-xl leading-relaxed text-[#1C1917] dark:text-[#F5F2EB] sm:text-2xl">
                        {activeQuote.text}
                      </blockquote>
                      <p className="mt-1.5 text-xs text-[#57534E] dark:text-[#B4BCC8]">
                        {activeQuote.source}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#books"
                className="inline-flex items-center gap-2 rounded-md bg-[#1B3B5A] px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#142D46] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5A] focus-visible:ring-offset-2 dark:bg-[#4D88BD] dark:hover:bg-[#3A72A5]"
              >
                <BookOpen className="h-4 w-4" />
                <span>تصفح المكتبة والمؤلفات</span>
              </a>

              <a
                href="#biography"
                className="inline-flex items-center gap-2 rounded-md border border-[#D6CEBE] bg-white px-6 py-3 text-sm font-medium text-[#1C1917] transition-colors duration-150 hover:bg-[#F3EFE6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5A] dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#F5F2EB] dark:hover:bg-[#1A2636]"
              >
                <span>قراءة السيرة الذاتية</span>
                <ArrowDownLeft className="h-4 w-4 text-[#8C6239] dark:text-[#D2A36A]" />
              </a>
            </div>
          </motion.div>

          {/* Archival Portrait Frame */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:col-span-5"
          >
            <div className="relative flex-1 overflow-hidden rounded-lg border border-[#E4DEC9] bg-[#F3EFE6] p-3 dark:border-[#28374B] dark:bg-[#16202E]">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-md bg-[#EBE6DF] dark:bg-[#1A2636] lg:h-full lg:min-h-[460px]">
                <Image
                  src={ARCHIVE_IMAGES.scholarPortrait}
                  alt="صورة أرشيفية لسماحة العلامة الشيخ عبدالعظيم المهتدي البحراني في رحاب المكتبة العلمية"
                  fill
                  priority
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-5">
                  <p className="font-editorial text-base font-medium text-white">
                    الشيخ عبدالعظيم غلوم المهتدي البحراني
                  </p>
                  <p className="mt-0.5 text-xs text-stone-200">
                    بورتريه أرشيفي · المكتبة العلمية بالمحرق
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Scholarly Record Strip */}
        <div className="mt-10 grid grid-cols-2 divide-y divide-[#E4DEC9] rounded-lg border border-[#E4DEC9] bg-white dark:divide-[#28374B] dark:border-[#28374B] dark:bg-[#16202E] sm:grid-cols-4 sm:divide-x sm:divide-x-reverse sm:divide-y-0">
          {SCHOLARLY_STATS.map((stat) => (
            <div key={stat.label} className="px-5 py-4">
              <div className="font-editorial text-xl font-bold text-[#1B3B5A] tabular-nums dark:text-[#D2A36A] sm:text-2xl">
                {stat.value}
              </div>
              <div className="mt-1 text-xs text-[#57534E] dark:text-[#B4BCC8]">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
