'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Headphones,
  Pause,
  Play,
  Search,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AUDIO_LECTURES,
  type AudioCategory,
  type AudioLecture,
} from '@/lib/scholar-data';

const AUDIO_CATEGORIES: AudioCategory[] = [
  'الكل',
  'الأخلاق والسلوك',
  'المجالس الحسينية',
  'التفسير والقرآن',
  'الأسرة والشباب',
];

function formatSeconds(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function AudioArchiveSection() {
  const [selectedCategory, setSelectedCategory] = useState<AudioCategory>('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTrack, setActiveTrack] = useState<AudioLecture>(AUDIO_LECTURES[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [voiceNarration, setVoiceNarration] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(AUDIO_LECTURES[0].id);

  const filteredLectures = useMemo(() => {
    return AUDIO_LECTURES.filter((item) => {
      const matchesCategory =
        selectedCategory === 'الكل' || item.category === selectedCategory;
      const q = searchQuery.trim();
      const matchesSearch =
        !q ||
        item.title.includes(q) ||
        item.summary.includes(q) ||
        item.category.includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Playback timer progression
  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = Math.round(1000 / playbackRate);
    const id = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= activeTrack.durationSec) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isPlaying, playbackRate, activeTrack.durationSec]);

  // Optional Arabic SpeechSynthesis readout of the active lecture summary
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (isPlaying && voiceNarration) {
      const text = `${activeTrack.title}. ${activeTrack.summary}`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = playbackRate;
      window.speechSynthesis.speak(utterance);
    }
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isPlaying, voiceNarration, activeTrack, playbackRate]);

  const handleSelectTrack = (lecture: AudioLecture) => {
    if (activeTrack.id === lecture.id) {
      setIsPlaying((prev) => !prev);
      return;
    }
    setActiveTrack(lecture);
    setCurrentTime(0);
    setIsPlaying(true);
    setExpandedId(lecture.id);
  };

  const handleStepTrack = (direction: 'prev' | 'next') => {
    const idx = AUDIO_LECTURES.findIndex((item) => item.id === activeTrack.id);
    if (idx === -1) return;
    const nextIndex =
      direction === 'next'
        ? (idx + 1) % AUDIO_LECTURES.length
        : (idx - 1 + AUDIO_LECTURES.length) % AUDIO_LECTURES.length;
    setActiveTrack(AUDIO_LECTURES[nextIndex]);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const progressPct = Math.min(
    100,
    Math.round((currentTime / activeTrack.durationSec) * 100)
  );

  return (
    <section id="audio" className="border-b border-[#E4DEC9] bg-[#FBF9F5] py-16 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4DEC9] pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#8C6239]">
              القسم الثاني · مستخرج ومفهرس من موقع صوت الشيعة
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#1C1917] sm:text-4xl">
              ٠٢. المكتبة الصوتية (صوت الشيعة)
            </h2>
          </div>

          <a
            href="https://shiavoice.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-md border border-[#D6CEBE] bg-white px-4 py-2 text-xs font-medium text-[#1B3B5A] transition-colors hover:bg-[#F3EFE6] whitespace-nowrap shrink-0 md:self-auto"
          >
            <span>زيارة أرشيف صوت الشيعة</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Active Audio Console */}
        <div className="mt-8 rounded-lg border border-[#E4DEC9] bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#8C6239]">
                <span>{activeTrack.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeTrack.sourcePlatform}</span>
              </div>
              <h3 className="mt-1.5 font-editorial text-2xl font-bold text-[#1C1917]">
                {activeTrack.title}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
                {activeTrack.summary}
              </p>
            </div>

            {/* Player Controls */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleStepTrack('prev')}
                aria-label="المحاضرة السابقة"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] text-[#1C1917] transition-colors hover:bg-[#F3EFE6]"
              >
                <SkipForward className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل المحاضرة'}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-[#1B3B5A] px-5 text-sm font-medium text-white transition-colors hover:bg-[#142D46] whitespace-nowrap shrink-0"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" />
                    <span>إيقاف مؤقت</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>تشغيل</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleStepTrack('next')}
                aria-label="المحاضرة التالية"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] text-[#1C1917] transition-colors hover:bg-[#F3EFE6]"
              >
                <SkipBack className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setPlaybackRate((prev) =>
                    prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1
                  )
                }
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] px-3 text-xs font-medium text-[#1C1917] tabular-nums transition-colors hover:bg-[#F3EFE6]"
              >
                {playbackRate}x
              </button>

              <button
                type="button"
                onClick={() => setVoiceNarration((prev) => !prev)}
                title="قراءة صوتية لملخص المحاضرة"
                className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  voiceNarration
                    ? 'border-[#1B3B5A] bg-[#1B3B5A]/10 text-[#1B3B5A]'
                    : 'border-[#E4DEC9] text-[#57534E] hover:bg-[#F3EFE6]'
                }`}
              >
                {voiceNarration ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
                <span>نطق الملخص</span>
              </button>
            </div>
          </div>

          {/* Scrub Bar */}
          <div className="mt-5 border-t border-[#E4DEC9] pt-4">
            <div className="flex items-center gap-3">
              <span className="w-12 text-xs font-medium text-[#57534E] tabular-nums">
                {formatSeconds(currentTime)}
              </span>
              <input
                type="range"
                aria-label="شريط التقدم الصوتي"
                min={0}
                max={activeTrack.durationSec}
                value={currentTime}
                onChange={(e) => setCurrentTime(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-[#1B3B5A]"
              />
              <span className="w-12 text-left text-xs font-medium text-[#57534E] tabular-nums">
                {activeTrack.durationLabel}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
              <span>نسبة التقدم: {progressPct}%</span>
              <a
                href={activeTrack.shiaVoiceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#1B3B5A] hover:underline"
              >
                <span>فتح التسجيل الكامل في موقع صوت الشيعة</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E4DEC9] bg-white p-1">
            {AUDIO_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1B3B5A] text-white'
                      : 'text-[#57534E] hover:bg-[#F3EFE6] hover:text-[#1C1917]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في المحاضرات الصوتية..."
              aria-label="البحث في المحاضرات الصوتية"
              className="w-full rounded-md border border-[#E4DEC9] bg-white py-2.5 pr-9 pl-3 text-sm text-[#1C1917] placeholder:text-[#57534E]/70 focus:border-[#1B3B5A] focus:outline-none"
            />
          </div>
        </div>

        {/* Audio Lecture List */}
        {filteredLectures.length === 0 ? (
          <div className="mt-6 rounded-lg border border-[#E4DEC9] bg-white p-10 text-center">
            <p className="font-editorial text-xl text-[#1C1917]">
              لم يُعثر على محاضرات صوتية مطابقة لبحثك
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('الكل');
                setSearchQuery('');
              }}
              className="mt-4 cursor-pointer rounded-md border border-[#D6CEBE] px-4 py-2 text-xs font-medium text-[#1B3B5A] hover:bg-[#F3EFE6]"
            >
              إعادة ضبط الفلاتر
            </button>
          </div>
        ) : (
          <div className="mt-6 divide-y divide-[#E4DEC9] rounded-lg border border-[#E4DEC9] bg-white">
            {filteredLectures.map((lecture, idx) => {
              const isSelected = activeTrack.id === lecture.id;
              const isExpanded = expandedId === lecture.id;
              return (
                <div key={lecture.id} className="p-5 transition-colors hover:bg-[#FBF9F5]/70">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-4">
                      <button
                        type="button"
                        onClick={() => handleSelectTrack(lecture)}
                        aria-label={`تشغيل ${lecture.title}`}
                        className={`mt-0.5 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                          isSelected && isPlaying
                            ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white'
                            : 'border-[#D6CEBE] bg-[#FBF9F5] text-[#1B3B5A] hover:bg-[#1B3B5A] hover:text-white'
                        }`}
                      >
                        {isSelected && isPlaying ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </button>

                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] tabular-nums">
                          <span className="font-medium text-[#8C6239]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{lecture.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{lecture.sourcePlatform}</span>
                          <span aria-hidden="true">·</span>
                          <span>المدة: {lecture.durationLabel}</span>
                        </div>
                        <h3 className="mt-1 font-editorial text-xl font-bold text-[#1C1917]">
                          {lecture.title}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : lecture.id)
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E4DEC9] bg-white px-3 py-1.5 text-xs font-medium text-[#57534E] transition-colors hover:bg-[#F3EFE6] hover:text-[#1C1917] whitespace-nowrap shrink-0"
                      >
                        <Headphones className="h-3.5 w-3.5" />
                        <span>المحاور</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 border-t border-[#E4DEC9] pt-4 pr-14">
                      <p className="text-sm leading-relaxed text-[#57534E]">
                        {lecture.summary}
                      </p>
                      <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {lecture.keyPoints.map((point) => (
                          <li
                            key={point}
                            className="rounded-md border border-[#E4DEC9] bg-[#FBF9F5] px-3 py-2 text-xs leading-relaxed text-[#292524]"
                          >
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
