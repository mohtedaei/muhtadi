'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Headphones,
  HelpCircle,
  Pause,
  Play,
  Search,
  Video,
  X,
} from 'lucide-react';
import {
  AUDIO_LECTURES,
  FRIDAY_SERMONS,
  QA_ITEMS,
  SCHOLAR_BOOKS,
  YOUTUBE_VIDEOS,
} from '@/lib/scholar-data';
import { useScholar } from './ScholarProviders';

const COMPASS_SECTIONS = [
  { id: 'biography', num: '٠١', label: 'السيرة' },
  { id: 'audio', num: '٠٢', label: 'الصوتيات' },
  { id: 'media', num: '٠٣', label: 'المرئيات' },
  { id: 'friday-sermons', num: '٠٤', label: 'الجمعة' },
  { id: 'books', num: '٠٥', label: 'المؤلفات' },
  { id: 'gallery', num: '٠٦', label: 'المعرض' },
  { id: 'qa', num: '٠٧', label: 'س وج' },
];

export default function GlobalArchiveTools() {
  const {
    searchOpen,
    setSearchOpen,
    activeTrack,
    isPlaying,
    currentTime,
    miniPlayerDismissed,
    togglePlay,
    dismissMiniPlayer,
    selectTrack,
  } = useScholar();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const [activeSectionId, setActiveSectionId] = useState<string>('biography');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    COMPASS_SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSectionId(id);
            }
          });
        },
        { rootMargin: '-35% 0px -50% 0px' }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((obs) => obs.disconnect());
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    const results: {
      id: string;
      type: string;
      title: string;
      subtitle: string;
      href: string;
      kind: 'audio' | 'video' | 'sermon' | 'book' | 'qa';
      onAction?: () => void;
    }[] = [];

    SCHOLAR_BOOKS.forEach((b) => {
      if (b.title.includes(q) || b.synopsis.includes(q) || b.category.includes(q)) {
        results.push({
          id: b.id,
          type: 'كتاب',
          title: b.title,
          subtitle: `${b.category} · ${b.volumesOrPages}`,
          href: '#books',
          kind: 'book',
        });
      }
    });

    AUDIO_LECTURES.forEach((a) => {
      if (a.title.includes(q) || a.summary.includes(q)) {
        results.push({
          id: a.id,
          type: 'صوتية',
          title: a.title,
          subtitle: `${a.category} · ${a.durationLabel}`,
          href: '#audio',
          kind: 'audio',
          onAction: () => selectTrack(a),
        });
      }
    });

    YOUTUBE_VIDEOS.forEach((v) => {
      if (v.title.includes(q) || v.description.includes(q)) {
        results.push({
          id: v.id,
          type: 'مرئية',
          title: v.title,
          subtitle: `${v.series} · ${v.duration}`,
          href: '#media',
          kind: 'video',
        });
      }
    });

    FRIDAY_SERMONS.forEach((s) => {
      if (s.title.includes(q) || s.firstSermonSummary.includes(q)) {
        results.push({
          id: s.id,
          type: 'خطبة جمعة',
          title: s.title,
          subtitle: `${s.number} · ${s.mosque}`,
          href: '#friday-sermons',
          kind: 'sermon',
        });
      }
    });

    QA_ITEMS.forEach((qa) => {
      if (qa.question.includes(q) || qa.answer.includes(q)) {
        results.push({
          id: qa.id,
          type: 'سؤال وجواب',
          title: qa.question,
          subtitle: qa.category,
          href: '#qa',
          kind: 'qa',
        });
      }
    });

    return results.slice(0, 12);
  }, [query, selectTrack]);

  const progressPct = Math.min(
    100,
    Math.round((currentTime / activeTrack.durationSec) * 100)
  );

  return (
    <>
      {/* Top Reading Progress Hairline */}
      <motion.div
        style={{ scaleX, transformOrigin: 'right' }}
        className="fixed inset-x-0 top-0 z-50 h-[2px] bg-[#8C6239] dark:bg-[#D2A36A]"
      />

      {/* Desktop Floating Section Compass */}
      <nav
        aria-label="بوصلة الأقسام"
        className="fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-1.5 rounded-lg border border-[#E4DEC9] bg-[#FBF9F5]/90 p-1.5 backdrop-blur-sm dark:border-[#28374B] dark:bg-[#16202E]/90 2xl:flex"
      >
        {COMPASS_SECTIONS.map((sec) => {
          const active = activeSectionId === sec.id;
          return (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className={`flex items-center gap-2 rounded px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#1B3B5A] text-white dark:bg-[#4D88BD]'
                  : 'text-[#57534E] hover:bg-[#F3EFE6] hover:text-[#1C1917] dark:text-[#B4BCC8] dark:hover:bg-[#1A2636] dark:hover:text-white'
              }`}
            >
              <span className="tabular-nums opacity-80">{sec.num}</span>
              <span>{sec.label}</span>
            </a>
          );
        })}
      </nav>

      {/* Global Archive Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-label="البحث الشامل في الأرشيف"
            className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-16 backdrop-blur-xs sm:pt-24"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-2xl overflow-hidden rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] shadow-xl dark:border-[#28374B] dark:bg-[#16202E]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 border-b border-[#E4DEC9] px-4 py-3.5 dark:border-[#28374B]">
                <Search className="h-5 w-5 shrink-0 text-[#8C6239] dark:text-[#D2A36A]" />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ابحث في المؤلفات، الصوتيات، المرئيات، خطب الجمعة، والأسئلة..."
                  className="w-full bg-transparent text-sm text-[#1C1917] placeholder:text-[#57534E]/70 focus:outline-none dark:text-[#F5F2EB] dark:placeholder:text-[#B4BCC8]/70"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="إغلاق البحث"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded border border-[#E4DEC9] text-[#57534E] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:text-[#B4BCC8] dark:hover:bg-[#1A2636]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-4">
                {!query.trim() ? (
                  <div className="py-6 text-center">
                    <p className="font-editorial text-lg text-[#1C1917] dark:text-[#F5F2EB]">
                      فهرس البحث الموحد في مكتبة سماحة الشيخ
                    </p>
                    <p className="mt-1 text-xs text-[#57534E] dark:text-[#B4BCC8]">
                      جرّب كلمات مثل: التسقيط، المتقين، البحرين، المحرق، الشباب، القرآن
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {['التسقيط', 'علماء البحرين', 'خطبة المتقين', 'الشباب', 'القرآن'].map(
                        (suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => setQuery(suggestion)}
                            className="cursor-pointer rounded-md border border-[#E4DEC9] bg-white px-3 py-1.5 text-xs text-[#1B3B5A] transition-colors hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#1A2636] dark:text-[#D2A36A] dark:hover:bg-[#223247]"
                          >
                            {suggestion}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ) : searchResults.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#57534E] dark:text-[#B4BCC8]">
                    لا توجد نتائج مطابقة لعبارة «{query}».
                  </p>
                ) : (
                  <ul className="divide-y divide-[#E4DEC9] dark:divide-[#28374B]">
                    {searchResults.map((res) => (
                      <li key={`${res.kind}-${res.id}`}>
                        <a
                          href={res.href}
                          onClick={() => {
                            res.onAction?.();
                            setSearchOpen(false);
                          }}
                          className="flex items-center justify-between gap-4 rounded-md px-3 py-3 transition-colors hover:bg-[#F3EFE6] dark:hover:bg-[#1A2636]"
                        >
                          <div className="flex items-start gap-3">
                            <span className="mt-0.5 text-[#1B3B5A] dark:text-[#D2A36A]">
                              {res.kind === 'book' && <BookOpen className="h-4 w-4" />}
                              {res.kind === 'audio' && <Headphones className="h-4 w-4" />}
                              {res.kind === 'video' && <Video className="h-4 w-4" />}
                              {res.kind === 'sermon' && <FileText className="h-4 w-4" />}
                              {res.kind === 'qa' && <HelpCircle className="h-4 w-4" />}
                            </span>
                            <div>
                              <div className="text-xs text-[#8C6239] dark:text-[#D2A36A]">
                                {res.type} · {res.subtitle}
                              </div>
                              <div className="font-editorial text-lg font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                                {res.title}
                              </div>
                            </div>
                          </div>
                          <ArrowLeft className="h-4 w-4 shrink-0 text-[#57534E] dark:text-[#B4BCC8]" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persistent Compact Audio Mini-Player */}
      <AnimatePresence>
        {isPlaying && !miniPlayerDismissed && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-[680px] overflow-hidden rounded-lg border border-[#D6CEBE] bg-[#1C1917]/95 text-white shadow-lg backdrop-blur-md dark:border-[#28374B] dark:bg-[#16202E]/95"
          >
            <div className="h-[2px] w-full bg-white/15">
              <div
                className="h-full bg-[#D2A36A] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md bg-[#1B3B5A] text-white transition-colors hover:bg-[#142D46]"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </button>
                <div className="min-w-0">
                  <a
                    href="#audio"
                    className="block truncate font-editorial text-base font-bold text-white hover:underline"
                  >
                    {activeTrack.title}
                  </a>
                  <span className="block truncate text-[11px] text-stone-300">
                    صوت الشيعة · {activeTrack.category}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={dismissMiniPlayer}
                aria-label="إخفاء المشغل المصغر"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded text-stone-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
