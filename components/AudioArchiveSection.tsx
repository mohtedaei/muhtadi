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
import { AUDIO_LECTURES, type AudioCategory } from '@/lib/scholar-data';
import { useScholar } from './ScholarProviders';

const AUDIO_CATEGORIES: AudioCategory[] = [
  'الكل',
  'الأخلاق والسلوك',
  'المجالس الحسينية',
  'التفسير والقرآن',
  'الأسرة والشباب',
];

const WAVE_HEIGHTS = [
  40, 68, 52, 88, 60, 95, 45, 76, 84, 50, 92, 62, 48, 78, 86, 54, 70, 94, 58, 44,
];

function formatSeconds(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function AudioArchiveSection() {
  const {
    activeTrack,
    isPlaying,
    currentTime,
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
  const [expandedId, setExpandedId] = useState<string | null>(AUDIO_LECTURES[0].id);

  const filteredLectures = useMemo(() => {
    return AUDIO_LECTURES.filter((item) => {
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
  }, [selectedCategory, onlyFavorites, favoriteAudioIds, searchQuery]);

  const progressPct = Math.min(
    100,
    Math.round((currentTime / activeTrack.durationSec) * 100)
  );

  return (
    <section
      id="audio"
      className="border-b border-[#E4DEC9] bg-[#FBF9F5] py-16 dark:border-[#28374B] dark:bg-[#0F1620] lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4DEC9] pb-6 dark:border-[#28374B] md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#8C6239] dark:text-[#D2A36A]">
              القسم الثاني · مستخرج ومفهرس من موقع صوت الشيعة
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#1C1917] dark:text-[#F5F2EB] sm:text-4xl">
              ٠٢. المكتبة الصوتية (صوت الشيعة)
            </h2>
          </div>

          <a
            href="https://shiavoice.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-md border border-[#D6CEBE] bg-white px-4 py-2 text-xs font-medium text-[#1B3B5A] transition-colors hover:bg-[#F3EFE6] whitespace-nowrap shrink-0 dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#D2A36A] dark:hover:bg-[#1A2636] md:self-auto"
          >
            <span>زيارة أرشيف صوت الشيعة</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Active Audio Console with Acoustic Waveform */}
        <div className="mt-8 rounded-lg border border-[#E4DEC9] bg-white p-5 dark:border-[#28374B] dark:bg-[#16202E] sm:p-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#8C6239] dark:text-[#D2A36A]">
                <span>{activeTrack.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeTrack.sourcePlatform}</span>
              </div>
              <h3 className="mt-1.5 font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                {activeTrack.title}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E] dark:text-[#B4BCC8]">
                {activeTrack.summary}
              </p>
            </div>

            {/* Waveform & Controls */}
            <div className="flex flex-col items-start gap-4 sm:items-end shrink-0">
              {/* Live Acoustic Waveform Bars */}
              <div
                aria-hidden="true"
                className="flex h-8 items-end gap-1 px-1"
              >
                {WAVE_HEIGHTS.map((height, idx) => (
                  <span
                    key={idx}
                    style={{
                      height: `${height}%`,
                      animationDelay: `${(idx % 5) * 0.12}s`,
                    }}
                    className={`w-1 rounded-full transition-colors ${
                      isPlaying
                        ? 'wave-bar-active bg-[#1B3B5A] dark:bg-[#D2A36A]'
                        : 'bg-[#D6CEBE] dark:bg-[#28374B]'
                    }`}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => stepTrack('prev')}
                  aria-label="المحاضرة السابقة"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] text-[#1C1917] transition-colors hover:bg-[#F3EFE6] dark:border-[#28374B] dark:text-[#F5F2EB] dark:hover:bg-[#1A2636]"
                >
                  <SkipForward className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل المحاضرة'}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-[#1B3B5A] px-5 text-sm font-medium text-white transition-colors hover:bg-[#142D46] whitespace-nowrap shrink-0 dark:bg-[#4D88BD] dark:hover:bg-[#3A72A5]"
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
                  onClick={() => stepTrack('next')}
                  aria-label="المحاضرة التالية"
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] text-[#1C1917] transition-colors hover:bg-[#F3EFE6] dark:border-[#28374B] dark:text-[#F5F2EB] dark:hover:bg-[#1A2636]"
                >
                  <SkipBack className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={cycleRate}
                  className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] px-3 text-xs font-medium text-[#1C1917] tabular-nums transition-colors hover:bg-[#F3EFE6] dark:border-[#28374B] dark:text-[#F5F2EB] dark:hover:bg-[#1A2636]"
                >
                  {playbackRate}x
                </button>

                <button
                  type="button"
                  onClick={toggleNarration}
                  title="قراءة صوتية لملخص المحاضرة"
                  className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    voiceNarration
                      ? 'border-[#1B3B5A] bg-[#1B3B5A]/10 text-[#1B3B5A] dark:border-[#4D88BD] dark:bg-[#4D88BD]/20 dark:text-[#D2A36A]'
                      : 'border-[#E4DEC9] text-[#57534E] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:text-[#B4BCC8] dark:hover:bg-[#1A2636]'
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

          {/* Scrub Bar */}
          <div className="mt-5 border-t border-[#E4DEC9] pt-4 dark:border-[#28374B]">
            <div className="flex items-center gap-3">
              <span className="w-12 text-xs font-medium text-[#57534E] tabular-nums dark:text-[#B4BCC8]">
                {formatSeconds(currentTime)}
              </span>
              <input
                type="range"
                aria-label="شريط التقدم الصوتي"
                min={0}
                max={activeTrack.durationSec}
                value={currentTime}
                onChange={(e) => seekTo(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-[#1B3B5A] dark:accent-[#D2A36A]"
              />
              <span className="w-12 text-left text-xs font-medium text-[#57534E] tabular-nums dark:text-[#B4BCC8]">
                {activeTrack.durationLabel}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E] dark:text-[#B4BCC8]">
              <span className="tabular-nums">نسبة التقدم: {progressPct}%</span>
              <a
                href={activeTrack.shiaVoiceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#1B3B5A] hover:underline dark:text-[#D2A36A]"
              >
                <span>فتح التسجيل الكامل في موقع صوت الشيعة</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E4DEC9] bg-white p-1 dark:border-[#28374B] dark:bg-[#16202E]">
              {AUDIO_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#1B3B5A] text-white dark:bg-[#4D88BD]'
                        : 'text-[#57534E] hover:bg-[#F3EFE6] hover:text-[#1C1917] dark:text-[#B4BCC8] dark:hover:bg-[#1A2636] dark:hover:text-white'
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
                  ? 'border-[#8C6239] bg-[#8C6239] text-white dark:border-[#D2A36A] dark:bg-[#D2A36A] dark:text-[#0F1620]'
                  : 'border-[#E4DEC9] bg-white text-[#57534E] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#B4BCC8]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span className="tabular-nums">
                المحفوظة ({favoriteAudioIds.length})
              </span>
            </button>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E] dark:text-[#B4BCC8]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في المحاضرات الصوتية..."
              aria-label="البحث في المحاضرات الصوتية"
              className="w-full rounded-md border border-[#E4DEC9] bg-white py-2.5 pr-9 pl-3 text-sm text-[#1C1917] placeholder:text-[#57534E]/70 focus:border-[#1B3B5A] focus:outline-none dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#F5F2EB] dark:placeholder:text-[#B4BCC8]/70"
            />
          </div>
        </div>

        {/* Audio Lecture List */}
        {filteredLectures.length === 0 ? (
          <div className="mt-6 rounded-lg border border-[#E4DEC9] bg-white p-10 text-center dark:border-[#28374B] dark:bg-[#16202E]">
            <p className="font-editorial text-xl text-[#1C1917] dark:text-[#F5F2EB]">
              لم يُعثر على محاضرات صوتية مطابقة لبحثك
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('الكل');
                setOnlyFavorites(false);
                setSearchQuery('');
              }}
              className="mt-4 cursor-pointer rounded-md border border-[#D6CEBE] px-4 py-2 text-xs font-medium text-[#1B3B5A] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:text-[#D2A36A] dark:hover:bg-[#1A2636]"
            >
              إعادة ضبط الفلاتر
            </button>
          </div>
        ) : (
          <div className="mt-6 divide-y divide-[#E4DEC9] rounded-lg border border-[#E4DEC9] bg-white dark:divide-[#28374B] dark:border-[#28374B] dark:bg-[#16202E]">
            {filteredLectures.map((lecture, idx) => {
              const isSelected = activeTrack.id === lecture.id;
              const isExpanded = expandedId === lecture.id;
              const isFav = favoriteAudioIds.includes(lecture.id);
              return (
                <div
                  key={lecture.id}
                  className="p-5 transition-colors hover:bg-[#FBF9F5]/70 dark:hover:bg-[#1A2636]/70"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          selectTrack(lecture);
                          setExpandedId(lecture.id);
                        }}
                        aria-label={`تشغيل ${lecture.title}`}
                        className={`mt-0.5 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                          isSelected && isPlaying
                            ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white dark:border-[#4D88BD] dark:bg-[#4D88BD]'
                            : 'border-[#D6CEBE] bg-[#FBF9F5] text-[#1B3B5A] hover:bg-[#1B3B5A] hover:text-white dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#D2A36A] dark:hover:bg-[#4D88BD] dark:hover:text-white'
                        }`}
                      >
                        {isSelected && isPlaying ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </button>

                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] tabular-nums dark:text-[#B4BCC8]">
                          <span className="font-medium text-[#8C6239] dark:text-[#D2A36A]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{lecture.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{lecture.sourcePlatform}</span>
                          <span aria-hidden="true">·</span>
                          <span>المدة: {lecture.durationLabel}</span>
                        </div>
                        <h3 className="mt-1 font-editorial text-xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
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
                            ? 'border-[#8C6239] bg-[#8C6239]/10 text-[#8C6239] dark:border-[#D2A36A] dark:text-[#D2A36A]'
                            : 'border-[#E4DEC9] bg-white text-[#57534E] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#B4BCC8]'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : lecture.id)
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E4DEC9] bg-white px-3 py-1.5 text-xs font-medium text-[#57534E] transition-colors hover:bg-[#F3EFE6] hover:text-[#1C1917] whitespace-nowrap shrink-0 dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#B4BCC8] dark:hover:bg-[#1A2636] dark:hover:text-white"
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
                    <div className="mt-4 border-t border-[#E4DEC9] pt-4 pr-14 dark:border-[#28374B]">
                      <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#B4BCC8]">
                        {lecture.summary}
                      </p>
                      <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {lecture.keyPoints.map((point) => (
                          <li
                            key={point}
                            className="rounded-md border border-[#E4DEC9] bg-[#FBF9F5] px-3 py-2 text-xs leading-relaxed text-[#292524] dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#D5DCE4]"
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
