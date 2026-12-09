'use client';

import { useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Headphones,
  HelpCircle,
  ImageIcon,
  Landmark,
  Mic2,
  Search,
  Video,
} from 'lucide-react';
import { ARCHIVE_IMAGES } from '@/lib/scholar-data';
import youthPortraitImg from '@/src/assets/images/scholar_youth_library_1796742521582.jpg';
import GeometricPattern from './GeometricPattern';
import { useScholar } from './ScholarProviders';

const HERO_SHOWCASES: {
  id: string;
  label: string;
  caption: string;
  image: StaticImageData | string;
  isPortrait: boolean;
}[] = [
  {
    id: 'portrait',
    label: 'البورتريه الأرشيفي',
    caption: 'سماحة العلامة الشيخ عبدالعظيم المهتدي البحراني · المحرق',
    image: ARCHIVE_IMAGES.scholarPortrait,
    isPortrait: true,
  },
  {
    id: 'youth-portrait',
    label: 'بورتريه الشباب',
    caption: 'صورة أرشيفية من بواكير المسيرة العلمية في النجف الأشرف',
    image: youthPortraitImg,
    isPortrait: true,
  },
  {
    id: 'early-portrait',
    label: 'بواكير الطلب',
    caption: 'صورة أرشيفية نادرة من سنوات النشأة وبدايات طلب العلوم الدينية',
    image: '/assets/aistudio/PHOTO-2026-05-09-16-12-40_2_dc8179fb.jpg',
    isPortrait: true,
  },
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
  {
    text: '«إذا أحيينا ذكرى الإمام الحسين عليه السلام، فليكن أثرها أمانةً في الأسواق، وبراً بالوالدين، وعفواً عند المقدرة.»',
    source: 'من كتاب: الحسين مدرسة الأجيال',
  },
];

const PORTAL_DOCK = [
  { href: '#biography', title: 'السيرة الذاتية', sub: '١٩٦٠م — الحاضر', icon: Landmark },
  { href: '#audio', title: 'صوت الشيعة', sub: 'المكتبة الصوتية', icon: Headphones },
  { href: '#media', title: 'المرئيات', sub: 'سلاسل يوتيوب', icon: Video },
  { href: '#friday-sermons', title: 'خطب الجمعة', sub: 'منبر المحرق', icon: Mic2 },
  { href: '#books', title: 'المؤلفات', sub: '+١٠٠ مصنّف', icon: BookOpen },
  { href: '#gallery', title: 'معرض الصور', sub: 'لوحات وثائقية', icon: ImageIcon },
  { href: '#qa', title: 'سؤال وجواب', sub: 'استفتاءات وحوارات', icon: HelpCircle },
];

export default function HeroSection() {
  const { setSearchOpen } = useScholar();
  const [showcaseIdx, setShowcaseIdx] = useState(0);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeShowcase = HERO_SHOWCASES[showcaseIdx];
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
    <section className="relative overflow-hidden border-b border-[#C89B54]/25 bg-[#0C1B2A] text-[#F8F4EC]">
      {/* Atmospheric Library Backdrop + Geometric Islamic Pattern */}
      <div className="pointer-events-none absolute inset-0">
        <Image
          src={ARCHIVE_IMAGES.heroLibrary}
          alt=""
          fill
          priority
          referrerPolicy="no-referrer"
          sizes="100vw"
          className="object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#0C1B2A] via-[#0C1B2A]/90 to-[#0C1B2A]/75" />
        <GeometricPattern className="opacity-[0.07] text-[#C89B54]" />
      </div>

      <div className="relative mx-auto max-w-[1200px] px-4 py-7 sm:px-6 sm:py-10 lg:py-14">
        {/* Top Action Strip */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#C89B54]/20 pb-4 sm:mb-8">
          <p className="text-xs font-medium text-[#E2B974]">
            البوابة العلمية والتبليغية · المحرق — مملكة البحرين
          </p>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#C89B54]/35 bg-[#13283D]/80 px-3.5 py-2 text-xs font-medium text-[#F8F4EC] transition-colors hover:border-[#C89B54] hover:bg-[#19344E] whitespace-nowrap shrink-0 sm:px-4"
          >
            <Search className="h-3.5 w-3.5 text-[#E2B974]" />
            <span>البحث السريع في جميع الأقسام</span>
          </button>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-7 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial & Interactive Quote Deck Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-7"
          >
            <div>
              <h1 className="font-editorial text-[1.55rem] font-bold leading-[1.35] text-right text-[#F8F4EC] sm:text-5xl sm:leading-[1.3] lg:text-[3.25rem]">
                سماحة العلامة الشيخ
                <span className="mt-1 block">
                  <span className="text-[#E2B974]">عبدالعظيم المهتدي</span>{' '}
                  البحراني
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-[1.85] text-[#D5CEC0] sm:mt-5 sm:text-[17px]">
                عالم دين، ومؤلف لأكثر من مائة مصنّف، وخطيب منبري وباحث إسلامي
                بحريني. امتد عطاؤه بين حوزات النجف الأشرف وقم ومشهد والبحرين في
                التفسير والتراجم وتوجيه الشباب وإحياء المنبر الحسيني.
              </p>

              {/* Interactive Flipping Quote Card */}
              <div className="mt-5 rounded-lg border border-[#C89B54]/30 bg-[#12263A]/85 p-4 backdrop-blur-sm sm:mt-7 sm:p-5">
                <div className="flex items-center justify-between gap-3 border-b border-[#C89B54]/20 pb-3">
                  <span className="text-xs font-semibold text-[#E2B974] tabular-nums">
                    إضاءة فكرية · {quoteIdx + 1} من {CURATED_QUOTES.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCopyQuote}
                      className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-[#C89B54]/30 bg-[#0C1B2A] px-2.5 text-[11px] font-medium text-[#F8F4EC] transition-colors hover:border-[#C89B54]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3 text-[#E2B974]" />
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
                      aria-label="البطاقة السابقة"
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#C89B54]/30 bg-[#0C1B2A] text-[#F8F4EC] hover:border-[#C89B54]"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setQuoteIdx((prev) => (prev + 1) % CURATED_QUOTES.length)
                      }
                      aria-label="البطاقة التالية"
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#C89B54]/30 bg-[#0C1B2A] text-[#F8F4EC] hover:border-[#C89B54]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 min-h-[4.5rem] sm:min-h-[5.5rem]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={quoteIdx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.22 }}
                    >
                      <blockquote className="font-editorial text-lg leading-relaxed text-[#F8F4EC] sm:text-2xl">
                        {activeQuote.text}
                      </blockquote>
                      <p className="mt-2 text-xs text-[#E2B974]">
                        {activeQuote.source}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
              <a
                href="#audio"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#C89B54] px-5 py-2.5 text-sm font-semibold text-[#0A1622] transition-colors duration-150 hover:bg-[#D9B06D] whitespace-nowrap sm:w-auto sm:px-6 sm:py-3"
              >
                <Headphones className="h-4 w-4" />
                <span>الاستماع لصوت الشيعة</span>
              </a>

              <a
                href="#books"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#C89B54]/40 bg-[#12263A]/80 px-5 py-2.5 text-sm font-medium text-[#F8F4EC] transition-colors duration-150 hover:border-[#C89B54] hover:bg-[#19344E] whitespace-nowrap sm:w-auto sm:px-6 sm:py-3"
              >
                <BookOpen className="h-4 w-4 text-[#E2B974]" />
                <span>استكشاف المؤلفات</span>
              </a>
            </div>
          </motion.div>

          {/* Interactive Archival Showcase Frame */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:col-span-5"
          >
            <div className="flex flex-1 flex-col rounded-lg border border-[#C89B54]/30 bg-[#12263A]/80 p-3">
              <div className="relative aspect-[3/4] min-h-[300px] w-full flex-1 overflow-hidden rounded-md bg-[#0A1622] sm:min-h-[380px] lg:min-h-[430px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeShowcase.id}
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="relative h-full w-full"
                  >
                    <Image
                      src={activeShowcase.image}
                      alt={activeShowcase.caption}
                      fill
                      priority
                      referrerPolicy="no-referrer"
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className={`object-cover ${
                        activeShowcase.isPortrait ? 'object-top' : 'object-center'
                      }`}
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A1622] via-[#0A1622]/55 to-transparent p-5">
                  <p className="font-editorial text-lg font-bold text-[#F8F4EC]">
                    {activeShowcase.label}
                  </p>
                  <p className="mt-0.5 text-xs text-[#D5CEC0]">
                    {activeShowcase.caption}
                  </p>
                </div>
              </div>

              {/* Interactive Frame Switcher */}
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {HERO_SHOWCASES.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setShowcaseIdx(idx)}
                    className={`cursor-pointer rounded px-2 py-2 text-[11px] font-medium transition-colors whitespace-nowrap truncate ${
                      idx === showcaseIdx
                        ? 'bg-[#C89B54] text-[#0A1622] font-semibold'
                        : 'bg-[#0C1B2A] text-[#D5CEC0] hover:bg-[#19344E] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Interactive 7-Portal Command Dock */}
        <div className="mt-7 grid grid-cols-2 gap-2 sm:mt-10 sm:grid-cols-4 sm:gap-2.5 lg:grid-cols-7">
          {PORTAL_DOCK.map((portal, idx) => {
            const Icon = portal.icon;
            const isLast = idx === PORTAL_DOCK.length - 1;
            return (
              <a
                key={portal.href}
                href={portal.href}
                className={`group flex rounded-lg border border-[#C89B54]/25 bg-[#12263A]/85 p-3.5 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#C89B54] hover:bg-[#18324B] ${
                  isLast
                    ? 'col-span-2 flex-row items-center justify-start gap-3 sm:col-span-2 lg:col-span-1 lg:flex-col lg:items-stretch lg:justify-between lg:gap-0'
                    : 'flex-col justify-between'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 text-[#E2B974] transition-transform duration-150 group-hover:scale-110" />
                <div className={isLast ? 'lg:mt-3' : 'mt-3'}>
                  <div className="font-editorial text-base font-bold text-[#F8F4EC]">
                    {portal.title}
                  </div>
                  <div className="text-[11px] text-[#D5CEC0] tabular-nums">
                    {portal.sub}
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
