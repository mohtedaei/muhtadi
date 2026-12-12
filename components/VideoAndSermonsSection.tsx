'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  PlayCircle,
} from 'lucide-react';
import type { SermonTopic, VideoSeries } from '@/lib/cms-types';
import { resolveArchiveImage } from '@/lib/image-registry';
import { sanitizeHref } from '@/lib/url-safety';
import ArchivePicture from './ArchivePicture';
import GeometricPattern from './GeometricPattern';
import { useScholar } from './ScholarProviders';

const VIDEO_SERIES_TABS: VideoSeries[] = [
  'الكل',
  'شرح خطبة المتقين',
  'دقيقة من وقتك',
  'المجالس الحسينية',
  'التدبر القرآني',
];

const SERMON_TOPICS: SermonTopic[] = [
  'الكل',
  'الأخلاق العامة',
  'الوحدة والتعايش',
  'الأسرة والمجتمع',
  'المناسبات الإسلامية',
];

export default function VideoAndSermonsSection() {
  const { cms } = useScholar();
  const [selectedSeries, setSelectedSeries] = useState<VideoSeries>('الكل');
  const [spotlightVideoId, setSpotlightVideoId] = useState<string>('');
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  const [selectedTopic, setSelectedTopic] = useState<SermonTopic>('الكل');
  const [activeSermonId, setActiveSermonId] = useState<string>('');
  const [sermonFontScale, setSermonFontScale] = useState<'base' | 'lg' | 'xl'>(
    'lg'
  );
  const [copiedSermon, setCopiedSermon] = useState(false);

  const youtubeVideos = cms.youtubeVideos;
  const fridaySermons = cms.fridaySermons;

  const filteredVideos = useMemo(() => {
    return youtubeVideos.filter(
      (video) => selectedSeries === 'الكل' || video.series === selectedSeries
    );
  }, [youtubeVideos, selectedSeries]);

  const spotlightVideo =
    youtubeVideos.find((v) => v.id === spotlightVideoId) ??
    filteredVideos[0] ??
    youtubeVideos[0];

  const filteredSermons = useMemo(() => {
    return fridaySermons.filter(
      (sermon) => selectedTopic === 'الكل' || sermon.topic === selectedTopic
    );
  }, [fridaySermons, selectedTopic]);

  const activeSermon =
    filteredSermons.find((s) => s.id === activeSermonId) ??
    filteredSermons[0] ??
    fridaySermons[0];

  const handleCopySermon = () => {
    if (!activeSermon) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      const fullText = `${activeSermon.title} (${activeSermon.number} - ${activeSermon.mosque})\n\n${activeSermon.fullExcerpts.join('\n\n')}`;
      navigator.clipboard.writeText(fullText);
      setCopiedSermon(true);
      window.setTimeout(() => setCopiedSermon(false), 2000);
    }
  };

  return (
    <>
      {/* SECTION 03: INTERACTIVE YOUTUBE CINEMA THEATER (Warm Ivory Parchment) */}
      <section
        id="media"
        className="border-b border-[#D6CBB4] bg-[#F5EFE3] py-11 text-[#1C1917] sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 border-b border-[#D6CBB4] pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold text-[#8C6239]">
                القسم الثالث · مستخرج من القنوات الدينية على يوتيوب
              </p>
              <h2 className="mt-1.5 font-editorial text-2xl font-bold text-[#1C1917] sm:text-4xl">
                ٠٣. قاعة المرئيات التفاعلية (يوتيوب)
              </h2>
            </div>

            <a
              href="https://www.youtube.com/results?search_query=%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D8%A7%D9%86%D9%8A"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 self-start rounded-md border border-[#1B3B5A] bg-[#1B3B5A] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#142D46] whitespace-nowrap shrink-0 md:self-auto"
            >
              <span>تصفح القناة على يوتيوب</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Series Filter Tabs */}
          <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-lg border border-[#D6CBB4] bg-[#EFE7D6] p-1.5">
            {VIDEO_SERIES_TABS.map((series) => {
              const active = selectedSeries === series;
              return (
                <button
                  key={series}
                  type="button"
                  onClick={() => setSelectedSeries(series)}
                  className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1B3B5A] text-white'
                      : 'text-[#44403C] hover:bg-white/70 hover:text-[#1C1917]'
                  }`}
                >
                  {series}
                </button>
              );
            })}
          </div>

          {/* Interactive Theater Spotlight Stage */}
          {spotlightVideo && (
          <div className="mt-6 grid grid-cols-1 overflow-hidden rounded-lg border border-[#C89B54]/40 bg-[#0F1B24] text-[#F8F4EC] shadow-lg sm:mt-8 lg:grid-cols-12">
            <div className="relative aspect-auto min-h-[250px] w-full sm:aspect-[16/9] lg:col-span-7 lg:aspect-auto lg:min-h-[360px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={spotlightVideo.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="relative h-full min-h-[250px] w-full"
                >
                  <ArchivePicture
                    src={resolveArchiveImage(
                      spotlightVideo.imageKey,
                      spotlightVideo.customImageUrl
                    )}
                    alt={spotlightVideo.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F1B24] via-black/50 to-black/25" />
                </motion.div>
              </AnimatePresence>

              <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-[#C89B54] px-2.5 py-1 text-[11px] font-semibold text-[#0A1622]">
                    {spotlightVideo.series}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-black/65 px-2.5 py-1 text-xs text-white tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-[#E2B974]" />
                    {spotlightVideo.duration}
                  </span>
                </div>

                <div>
                  <p className="text-[11px] text-[#E2B974] sm:text-xs">
                    {spotlightVideo.episodeLabel} · {spotlightVideo.channel}
                  </p>
                  <h3 className="mt-1 font-editorial text-lg font-bold leading-snug text-white sm:text-3xl">
                    {spotlightVideo.title}
                  </h3>
                  <div className="mt-3 flex flex-wrap items-center gap-3 sm:mt-4">
                    <a
                      href={sanitizeHref(spotlightVideo.youtubeSearchUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-md bg-[#C89B54] px-4 py-2 text-xs font-semibold text-[#0A1622] transition-colors hover:bg-[#D9B06D] sm:px-5 sm:py-2.5"
                    >
                      <PlayCircle className="h-4 w-4" />
                      <span>تشغيل على يوتيوب</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Chapters Panel */}
            <div className="flex flex-col justify-between border-t border-[#C89B54]/20 p-4 sm:p-5 lg:col-span-5 lg:border-t-0 lg:border-r lg:p-6">
              <div>
                <h4 className="text-xs font-semibold text-[#E2B974]">
                  نبذة المحاضرة وفهرس الدقائق
                </h4>
                <p className="mt-2.5 text-sm leading-relaxed text-[#D5CEC0]">
                  {spotlightVideo.description}
                </p>

                <div className="mt-5 space-y-2">
                  {spotlightVideo.chapters.map((ch, idx) => (
                    <button
                      key={`${ch.time}-${idx}`}
                      type="button"
                      onClick={() => setActiveChapterIdx(idx)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-md border px-3.5 py-2.5 text-right text-xs transition-colors ${
                        activeChapterIdx === idx
                          ? 'border-[#C89B54] bg-[#182C3D] text-white'
                          : 'border-[#C89B54]/20 bg-[#132230] text-[#D5CEC0] hover:border-[#C89B54]/50'
                      }`}
                    >
                      <span>{ch.label}</span>
                      <span className="font-semibold text-[#E2B974] tabular-nums">
                        {ch.time}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-[#C89B54]/20 pt-3 text-[11px] text-[#D5CEC0]">
                اختر أي محاضرة من القائمة أدناه لعرضها في شاشة العرض الرئيسية.
              </div>
            </div>
          </div>
          )}

          {/* Selectable Video Strip */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredVideos.map((video) => {
              const isSpotlight = spotlightVideo ? video.id === spotlightVideo.id : false;
              return (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => {
                    setSpotlightVideoId(video.id);
                    setActiveChapterIdx(0);
                  }}
                  className={`flex cursor-pointer items-center gap-3.5 rounded-lg border p-3 text-right transition-all duration-150 ${
                    isSpotlight
                      ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white shadow-md'
                      : 'border-[#D6CBB4] bg-[#FAF6EE] text-[#1C1917] hover:border-[#8C6239] hover:bg-white'
                  }`}
                >
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded bg-[#0F1B24]">
                    <ArchivePicture
                      src={resolveArchiveImage(video.imageKey, video.customImageUrl)}
                      alt={video.title}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-[11px] tabular-nums ${
                        isSpotlight ? 'text-[#E2B974]' : 'text-[#8C6239]'
                      }`}
                    >
                      {video.series} · {video.duration}
                    </div>
                    <div className="mt-0.5 line-clamp-2 font-editorial text-base font-bold leading-snug">
                      {video.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 04: FRIDAY SERMONS IN DEEP EMERALD HERITAGE */}
      <section
        id="friday-sermons"
        className="relative overflow-hidden border-b border-[#C89B54]/25 bg-[#0D211C] py-11 text-[#F8F4EC] sm:py-16 lg:py-20"
      >
        <GeometricPattern className="opacity-[0.05] text-[#C89B54]" />

        <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 border-b border-[#C89B54]/20 pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium text-[#E2B974]">
                القسم الرابع · منبر المحرق والوعظ الأسبوعي
              </p>
              <h2 className="mt-1.5 font-editorial text-2xl font-bold text-[#F8F4EC] sm:text-4xl">
                ٠٤. منبر خطب الجمعة التفاعلي
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#D5CEC0]">
              اختر الخطبة من الفهرس لقراءة محوري الخطبة الأولى والثانية مباشرة
              بأدوات التحكم بالخط والنسخ.
            </p>
          </div>

          {/* Sermon Topic Filter */}
          <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-lg border border-[#C89B54]/25 bg-[#122B24] p-1.5">
            {SERMON_TOPICS.map((topic) => {
              const active = selectedTopic === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setSelectedTopic(topic)}
                  className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#C89B54] text-[#0A1622] font-semibold'
                      : 'text-[#D5CEC0] hover:bg-[#193B32] hover:text-white'
                  }`}
                >
                  {topic}
                </button>
              );
            })}
          </div>

          {/* Interactive Split-Minbar Workspace */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Index Rail */}
            <div className="space-y-3 lg:col-span-4">
              {filteredSermons.map((sermon) => {
                const isSelected = activeSermon ? sermon.id === activeSermon.id : false;
                return (
                  <button
                    key={sermon.id}
                    type="button"
                    onClick={() => setActiveSermonId(sermon.id)}
                    className={`w-full cursor-pointer rounded-lg border p-4 text-right transition-all duration-150 ${
                      isSelected
                        ? 'border-[#E2B974] bg-[#16362D] shadow-md'
                        : 'border-[#C89B54]/20 bg-[#112922] hover:border-[#C89B54]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                      <span className="font-semibold text-[#E2B974]">
                        {sermon.number}
                      </span>
                      <span className="text-[#D5CEC0]">{sermon.hijriDate}</span>
                    </div>
                    <h3 className="mt-1.5 font-editorial text-lg font-bold leading-snug text-white sm:text-xl">
                      {sermon.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#D5CEC0]">
                      {sermon.mosque} · {sermon.topic}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Live Minbar Scroll Reader */}
            {activeSermon && (
            <div className="rounded-lg border border-[#C89B54]/30 bg-[#122B24] p-4 sm:p-8 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C89B54]/20 pb-4">
                <div className="text-xs text-[#E2B974] tabular-nums">
                  {activeSermon.number} · {activeSermon.mosque} ·{' '}
                  {activeSermon.hijriDate}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 rounded border border-[#C89B54]/25 bg-[#0D211C] p-1">
                    {(
                      [
                        { key: 'base', label: 'عادي' },
                        { key: 'lg', label: 'متوسط' },
                        { key: 'xl', label: 'كبير' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setSermonFontScale(opt.key)}
                        className={`cursor-pointer rounded px-2.5 py-1 text-[11px] font-medium ${
                          sermonFontScale === opt.key
                            ? 'bg-[#C89B54] text-[#0A1622] font-semibold'
                            : 'text-[#D5CEC0] hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleCopySermon}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#C89B54]/30 bg-[#0D211C] px-3 py-1.5 text-xs font-medium text-[#E2B974] hover:border-[#C89B54]"
                  >
                    {copiedSermon ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>نسخ الخطبة</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSermon.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="mt-6"
                >
                  <h3 className="font-editorial text-xl font-bold text-white sm:text-3xl">
                    {activeSermon.title}
                  </h3>

                  <div className="mt-5 grid grid-cols-1 gap-4 rounded-md border border-[#C89B54]/20 bg-[#0D211C] p-4 sm:grid-cols-2">
                    <div>
                      <h4 className="text-xs font-semibold text-[#E2B974]">
                        الخطبة الأولى (الموعظة والتقوى)
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#D5CEC0]">
                        {activeSermon.firstSermonSummary}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-[#E2B974]">
                        الخطبة الثانية (الشأن المجتمعي)
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#D5CEC0]">
                        {activeSermon.secondSermonSummary}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    {activeSermon.fullExcerpts.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className={`font-editorial leading-[1.95] text-[#F8F4EC] ${
                          sermonFontScale === 'base'
                            ? 'text-base'
                            : sermonFontScale === 'lg'
                              ? 'text-lg'
                              : 'text-xl'
                        }`}
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
