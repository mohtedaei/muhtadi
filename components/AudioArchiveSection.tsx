'use client';

import { useMemo, useState } from 'react';
import {
  Bookmark,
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
import type { AudioCategory } from '@/lib/cms-types';
import { sanitizeHref, sanitizeStreamCode } from '@/lib/url-safety';
import GeometricPattern from './GeometricPattern';
import { useScholar } from './ScholarProviders';

const AUDIO_CATEGORIES: AudioCategory[] = [
  'الكل',
  'الأخلاق والسلوك',
  'المجالس الحسينية',
  'التفسير والقرآن',
  'الأسرة والشباب',
];

const WAVE_HEIGHTS = [
  38, 72, 54, 92, 64, 96, 44, 80, 86, 50, 94, 60, 46, 82, 88, 56, 72, 95, 62, 42,
];

function formatSeconds(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function AudioArchiveSection() {
  const {
    cms,
    activeTrack,
    isPlaying,
    isBuffering,
    audioError,
    useEmbedFallback,
    currentTime,
    durationSec,
    playbackRate,
    voiceNarration,
    favoriteAudioIds,
    selectTrack,
    togglePlay,
    stepTrack,
    seekTo,
    cycleRate,
    toggleNarration,
    toggleFavoriteAudio,
  } = useScholar();

  const [selectedCategory, setSelectedCategory] = useState<AudioCategory>('الكل');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(
    cms.audioLectures[0]?.id ?? null
  );

  const filteredLectures = useMemo(() => {
    return cms.audioLectures.filter((item) => {
      const matchesCategory =
        selectedCategory === 'الكل' || item.category === selectedCategory;
      const matchesFav = !onlyFavorites || favoriteAudioIds.includes(item.id);
      const q = searchQuery.trim();
      const matchesSearch =
        !q ||
        item.title.includes(q) ||
        item.summary.includes(q) ||
        item.category.includes(q);
      return matchesCategory && matchesFav && matchesSearch;
    });
  }, [cms.audioLectures, selectedCategory, onlyFavorites, favoriteAudioIds, searchQuery]);

  const effectiveDuration = durationSec > 0 ? durationSec : activeTrack.durationSec;
  const progressPct = Math.min(
    100,
    Math.round((currentTime / effectiveDuration) * 100)
  );
  const safeStreamCode = sanitizeStreamCode(activeTrack.streamCode);

  return (
    <section
      id="audio"
      className="relative overflow-hidden border-b border-[#C89B54]/20 bg-[#0F1B24] py-11 text-[#F8F4EC] sm:py-16 lg:py-20"
    >
      <GeometricPattern className="opacity-[0.04] text-[#C89B54]" />

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#C89B54]/20 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#E2B974]">
              القسم الثاني · مستخرج ومفهرس من موقع صوت الشيعة
            </p>
            <h2 className="mt-1.5 font-editorial text-2xl font-bold text-[#F8F4EC] sm:text-4xl">
              ٠٢. الاستوديو الصوتي (أرشيف صوت الشيعة)
            </h2>
          </div>

          <a
            href="https://shiavoice.com/@eabdaleazim-almuhtadi"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-md border border-[#C89B54]/35 bg-[#162735] px-4 py-2 text-xs font-medium text-[#E2B974] transition-colors hover:border-[#C89B54] hover:bg-[#1D3345] whitespace-nowrap shrink-0 md:self-auto"
          >
            <span>زيارة أرشيف صوت الشيعة</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Active Audio Studio Console */}
        <div className="mt-6 rounded-lg border border-[#C89B54]/30 bg-[#152431] p-4 shadow-lg sm:mt-8 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:gap-6 lg:flex-row lg:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#E2B974] sm:text-xs">
                <span>{activeTrack.category}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#D5CEC0]">{activeTrack.sourcePlatform}</span>
              </div>
              <h3 className="mt-1.5 font-editorial text-xl font-bold leading-snug text-white sm:text-3xl">
                {activeTrack.title}
              </h3>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#D5CEC0] sm:text-sm">
                {activeTrack.summary}
              </p>
            </div>

            {/* Waveform & Controls */}
            <div className="flex w-full flex-col items-stretch gap-3 sm:items-end sm:gap-4 lg:w-auto lg:shrink-0">
              <div
                aria-hidden="true"
                className="flex h-8 items-end justify-start gap-1 px-0 sm:h-10 sm:justify-end sm:px-1"
              >
                {WAVE_HEIGHTS.map((height, idx) => (
                  <span
                    key={idx}
                    style={{
                      height: `${height}%`,
                      animationDelay: `${(idx % 5) * 0.11}s`,
                    }}
                    className={`w-1 rounded-full transition-colors sm:w-1.5 ${
                      isPlaying ? 'wave-bar-active bg-[#E2B974]' : 'bg-[#2C4459]'
                    }`}
                  />
                ))}
              </div>

              <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepTrack('prev')}
                    aria-label="المحاضرة السابقة"
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#C89B54]/30 bg-[#0F1B24] text-[#F8F4EC] transition-colors hover:border-[#C89B54] sm:h-10 sm:w-10"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل المحاضرة'}
                    className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#C89B54] px-4 text-xs font-semibold text-[#0A1622] transition-colors hover:bg-[#D9B06D] whitespace-nowrap sm:h-11 sm:flex-initial sm:px-5 sm:text-sm"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-4 w-4" />
                        <span>{isBuffering ? 'جاري التحميل...' : 'إيقاف مؤقت'}</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" />
                        <span>تشغيل المحاضرة</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => stepTrack('next')}
                    aria-label="المحاضرة التالية"
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#C89B54]/30 bg-[#0F1B24] text-[#F8F4EC] transition-colors hover:border-[#C89B54] sm:h-10 sm:w-10"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
                  <button
                    type="button"
                    onClick={cycleRate}
                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-md border border-[#C89B54]/30 bg-[#0F1B24] px-3 text-xs font-medium text-[#E2B974] tabular-nums transition-colors hover:border-[#C89B54] sm:h-10"
                  >
                    {playbackRate}x
                  </button>

                  <button
                    type="button"
                    onClick={toggleNarration}
                    title="قراءة صوتية لملخص المحاضرة"
                    className={`inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors whitespace-nowrap sm:h-10 ${
                      voiceNarration
                        ? 'border-[#E2B974] bg-[#E2B974]/20 text-[#E2B974]'
                        : 'border-[#C89B54]/30 bg-[#0F1B24] text-[#D5CEC0] hover:border-[#C89B54]'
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
            </div>
          </div>

          {/* Scrub Bar */}
          <div className="mt-4 border-t border-[#C89B54]/20 pt-3.5 sm:mt-5 sm:pt-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="w-10 text-[11px] font-medium text-[#D5CEC0] tabular-nums sm:w-12 sm:text-xs">
                {formatSeconds(currentTime)}
              </span>
              <input
                type="range"
                aria-label="شريط التقدم الصوتي"
                min={0}
                max={effectiveDuration}
                value={Math.min(currentTime, effectiveDuration)}
                onChange={(e) => seekTo(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-[#E2B974]"
              />
              <span className="w-10 text-left text-[11px] font-medium text-[#D5CEC0] tabular-nums sm:w-12 sm:text-xs">
                {formatSeconds(effectiveDuration)}
              </span>
            </div>
            <div className="mt-2.5 flex flex-col gap-1.5 text-[11px] text-[#D5CEC0] sm:flex-row sm:items-center sm:justify-between sm:text-xs">
              <span className="tabular-nums">
                نسبة التقدم: {progressPct}%
                {isBuffering ? ' · جاري الاتصال بالبث الصوتي...' : ''}
              </span>
              <a
                href={sanitizeHref(activeTrack.shiaVoiceUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#E2B974] hover:underline"
              >
                <span>فتح التسجيل الكامل في موقع صوت الشيعة</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Embedded Fallback Player if direct MP3 stream is blocked by browser/network */}
          {(audioError || useEmbedFallback) && safeStreamCode && (
            <div className="mt-4 overflow-hidden rounded-md border border-[#C89B54]/35 bg-[#0F1B24] p-2">
              <p className="mb-2 text-xs text-[#E2B974]">
                تم تفعيل مشغل صوت الشيعة المدمج لتشغيل المحاضرة مباشرة:
              </p>
              <iframe
                src={`https://shiavoice.com/embed-${encodeURIComponent(safeStreamCode)}`}
                title={activeTrack.title}
                className="h-24 w-full rounded border-0"
                allow="autoplay"
                sandbox="allow-scripts allow-same-origin"
                referrerPolicy="no-referrer"
              />
            </div>
          )}
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#C89B54]/25 bg-[#152431] p-1">
              {AUDIO_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#C89B54] text-[#0A1622] font-semibold'
                        : 'text-[#D5CEC0] hover:bg-[#1C3042] hover:text-white'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setOnlyFavorites((prev) => !prev)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                onlyFavorites
                  ? 'border-[#E2B974] bg-[#E2B974] text-[#0A1622] font-semibold'
                  : 'border-[#C89B54]/25 bg-[#152431] text-[#D5CEC0] hover:border-[#C89B54]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span className="tabular-nums">
                المحفوظة ({favoriteAudioIds.length})
              </span>
            </button>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D5CEC0]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في المحاضرات الصوتية..."
              aria-label="البحث في المحاضرات الصوتية"
              className="w-full rounded-md border border-[#C89B54]/25 bg-[#152431] py-2.5 pr-9 pl-3 text-sm text-white placeholder:text-[#D5CEC0]/60 focus:border-[#E2B974] focus:outline-none"
            />
          </div>
        </div>

        {/* Audio Lecture List */}
        {filteredLectures.length === 0 ? (
          <div className="mt-6 rounded-lg border border-[#C89B54]/25 bg-[#152431] p-10 text-center">
            <p className="font-editorial text-xl text-white">
              لم يُعثر على محاضرات صوتية مطابقة لبحثك
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('الكل');
                setOnlyFavorites(false);
                setSearchQuery('');
              }}
              className="mt-4 cursor-pointer rounded-md border border-[#C89B54]/40 px-4 py-2 text-xs font-medium text-[#E2B974] hover:bg-[#1C3042]"
            >
              إعادة ضبط الفلاتر
            </button>
          </div>
        ) : (
          <div className="mt-6 divide-y divide-[#C89B54]/15 rounded-lg border border-[#C89B54]/25 bg-[#152431]">
            {filteredLectures.map((lecture, idx) => {
              const isSelected = activeTrack.id === lecture.id;
              const isExpanded = expandedId === lecture.id;
              const isFav = favoriteAudioIds.includes(lecture.id);
              return (
                <div
                  key={lecture.id}
                  className={`p-4 transition-colors sm:p-5 ${
                    isSelected ? 'bg-[#1A2D3D]' : 'hover:bg-[#182938]'
                  }`}
                >
                  <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-center sm:gap-4">
                    <div className="flex items-start gap-3 sm:gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          selectTrack(lecture);
                          setExpandedId(lecture.id);
                        }}
                        aria-label={`تشغيل ${lecture.title}`}
                        className={`mt-0.5 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                          isSelected && isPlaying
                            ? 'border-[#E2B974] bg-[#E2B974] text-[#0A1622]'
                            : 'border-[#C89B54]/35 bg-[#0F1B24] text-[#E2B974] hover:bg-[#E2B974] hover:text-[#0A1622]'
                        }`}
                      >
                        {isSelected && isPlaying ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#D5CEC0] tabular-nums sm:text-xs">
                          <span className="font-semibold text-[#E2B974]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{lecture.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{lecture.sourcePlatform}</span>
                          <span aria-hidden="true">·</span>
                          <span>المدة: {lecture.durationLabel}</span>
                        </div>
                        <h3 className="mt-1 font-editorial text-lg font-bold leading-snug text-white sm:text-xl">
                          {lecture.title}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleFavoriteAudio(lecture.id)}
                        aria-label={isFav ? 'إزالة من المحفوظات' : 'حفظ المحاضرة'}
                        className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                          isFav
                            ? 'border-[#E2B974] bg-[#E2B974]/20 text-[#E2B974]'
                            : 'border-[#C89B54]/25 bg-[#0F1B24] text-[#D5CEC0] hover:border-[#C89B54]'
                        }`}
                      >
                        <Bookmark
                          className="h-3.5 w-3.5"
                          fill={isFav ? 'currentColor' : 'none'}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : lecture.id)
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#C89B54]/25 bg-[#0F1B24] px-3 py-1.5 text-xs font-medium text-[#D5CEC0] transition-colors hover:border-[#C89B54] hover:text-white whitespace-nowrap shrink-0"
                      >
                        <Headphones className="h-3.5 w-3.5 text-[#E2B974]" />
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
                    <div className="mt-4 border-t border-[#C89B54]/15 pt-4 pr-0 sm:pr-14">
                      <p className="text-sm leading-relaxed text-[#D5CEC0]">
                        {lecture.summary}
                      </p>
                      <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {lecture.keyPoints.map((point) => (
                          <li
                            key={point}
                            className="rounded-md border border-[#C89B54]/20 bg-[#0F1B24] px-3 py-2 text-xs leading-relaxed text-[#F8F4EC]"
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
