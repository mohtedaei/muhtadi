'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookText,
  Check,
  Clock,
  Copy,
  ExternalLink,
  PlayCircle,
  X,
} from 'lucide-react';
import {
  ARCHIVE_IMAGES,
  FRIDAY_SERMONS,
  YOUTUBE_VIDEOS,
  type FridaySermon,
  type SermonTopic,
  type VideoSeries,
  type YouTubeVideo,
} from '@/lib/scholar-data';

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
  const [selectedSeries, setSelectedSeries] = useState<VideoSeries>('الكل');
  const [activeVideo, setActiveVideo] = useState<YouTubeVideo | null>(null);

  const [selectedTopic, setSelectedTopic] = useState<SermonTopic>('الكل');
  const [activeSermon, setActiveSermon] = useState<FridaySermon | null>(null);
  const [sermonFontScale, setSermonFontScale] = useState<'base' | 'lg' | 'xl'>('lg');
  const [copiedSermon, setCopiedSermon] = useState(false);

  const filteredVideos = useMemo(() => {
    return YOUTUBE_VIDEOS.filter(
      (video) => selectedSeries === 'الكل' || video.series === selectedSeries
    );
  }, [selectedSeries]);

  const filteredSermons = useMemo(() => {
    return FRIDAY_SERMONS.filter(
      (sermon) => selectedTopic === 'الكل' || sermon.topic === selectedTopic
    );
  }, [selectedTopic]);

  const handleCopySermon = (sermon: FridaySermon) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      const fullText = `${sermon.title} (${sermon.number} - ${sermon.mosque})\n\n${sermon.fullExcerpts.join('\n\n')}`;
      navigator.clipboard.writeText(fullText);
      setCopiedSermon(true);
      window.setTimeout(() => setCopiedSermon(false), 2000);
    }
  };

  return (
    <>
      {/* SECTION 03: YOUTUBE VIDEO LECTURES */}
      <section
        id="media"
        className="border-b border-[#E4DEC9] bg-white py-16 dark:border-[#28374B] dark:bg-[#131C28] lg:py-20"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E4DEC9] pb-6 dark:border-[#28374B] md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium text-[#8C6239] dark:text-[#D2A36A]">
                القسم الثالث · مستخرج من القنوات الدينية على يوتيوب
              </p>
              <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#1C1917] dark:text-[#F5F2EB] sm:text-4xl">
                ٠٣. المرئيات والمجالس المسجلة (يوتيوب)
              </h2>
            </div>

            <a
              href="https://www.youtube.com/results?search_query=%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D8%A7%D9%86%D9%8A"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 self-start rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#1B3B5A] transition-colors hover:bg-[#F3EFE6] whitespace-nowrap shrink-0 dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#D2A36A] dark:hover:bg-[#1A2636] md:self-auto"
            >
              <span>تصفح القناة على يوتيوب</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Series Filter Tabs */}
          <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-1.5 dark:border-[#28374B] dark:bg-[#16202E]">
            {VIDEO_SERIES_TABS.map((series) => {
              const active = selectedSeries === series;
              return (
                <button
                  key={series}
                  type="button"
                  onClick={() => setSelectedSeries(series)}
                  className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1B3B5A] text-white dark:bg-[#4D88BD]'
                      : 'text-[#57534E] hover:bg-[#F3EFE6] hover:text-[#1C1917] dark:text-[#B4BCC8] dark:hover:bg-[#1A2636] dark:hover:text-white'
                  }`}
                >
                  {series}
                </button>
              );
            })}
          </div>

          {/* Video Grid */}
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredVideos.map((video) => (
              <motion.article
                key={video.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col overflow-hidden rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#D6CEBE] dark:border-[#28374B] dark:bg-[#16202E]"
              >
                <button
                  type="button"
                  onClick={() => setActiveVideo(video)}
                  className="group relative aspect-[16/9] w-full cursor-pointer overflow-hidden bg-[#EBE6DF] text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5A] dark:bg-[#1A2636]"
                >
                  <Image
                    src={ARCHIVE_IMAGES[video.imageKey]}
                    alt={video.title}
                    fill
                    referrerPolicy="no-referrer"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4">
                    <span className="text-xs font-medium text-stone-200">
                      {video.episodeLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded bg-black/60 px-2 py-0.5 text-xs text-white tabular-nums">
                      <Clock className="h-3 w-3" />
                      {video.duration}
                    </span>
                  </div>
                  <div className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#1B3B5A] transition-transform duration-200 group-hover:scale-105">
                    <PlayCircle className="h-5 w-5" />
                  </div>
                </button>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#8C6239] dark:text-[#D2A36A]">
                      <span>{video.series}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#57534E] dark:text-[#B4BCC8]">
                        {video.channel}
                      </span>
                    </div>
                    <h3 className="mt-2 font-editorial text-xl font-bold leading-snug text-[#1C1917] dark:text-[#F5F2EB]">
                      {video.title}
                    </h3>
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#57534E] dark:text-[#B4BCC8]">
                      {video.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E4DEC9] pt-4 dark:border-[#28374B]">
                    <button
                      type="button"
                      onClick={() => setActiveVideo(video)}
                      className="cursor-pointer text-xs font-semibold text-[#1B3B5A] hover:underline dark:text-[#D2A36A]"
                    >
                      عرض الفهرس والتفاصيل
                    </button>
                    <a
                      href={video.youtubeSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E] hover:text-[#1C1917] dark:text-[#B4BCC8] dark:hover:text-white"
                    >
                      <span>مشاهدة على يوتيوب</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 04: FRIDAY SERMONS */}
      <section
        id="friday-sermons"
        className="border-b border-[#E4DEC9] bg-[#F3EFE6]/55 py-16 dark:border-[#28374B] dark:bg-[#0B1018] lg:py-20"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E4DEC9] pb-6 dark:border-[#28374B] md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium text-[#8C6239] dark:text-[#D2A36A]">
                القسم الرابع · منبر المحرق والوعظ الأسبوعي
              </p>
              <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#1C1917] dark:text-[#F5F2EB] sm:text-4xl">
                ٠٤. أرشيف خطب الجمعة
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#57534E] dark:text-[#B4BCC8]">
              مختارات موثقة من الخطب الأولى والثانية في التزكية والأخلاق العامة
              وشؤون الأسرة والسلم الأهلي.
            </p>
          </div>

          {/* Sermon Topic Filter */}
          <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E4DEC9] bg-white p-1.5 dark:border-[#28374B] dark:bg-[#16202E]">
            {SERMON_TOPICS.map((topic) => {
              const active = selectedTopic === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setSelectedTopic(topic)}
                  className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1B3B5A] text-white dark:bg-[#4D88BD]'
                      : 'text-[#57534E] hover:bg-[#F3EFE6] hover:text-[#1C1917] dark:text-[#B4BCC8] dark:hover:bg-[#1A2636] dark:hover:text-white'
                  }`}
                >
                  {topic}
                </button>
              );
            })}
          </div>

          {/* Sermons Grid */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {filteredSermons.map((sermon) => (
              <article
                key={sermon.id}
                className="flex flex-col justify-between rounded-lg border border-[#E4DEC9] bg-white p-6 transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#28374B] dark:bg-[#16202E]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] tabular-nums dark:text-[#B4BCC8]">
                    <span className="font-semibold text-[#1B3B5A] dark:text-[#4D88BD]">
                      {sermon.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{sermon.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sermon.mosque}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#8C6239] dark:text-[#D2A36A]">
                      {sermon.hijriDate}
                    </span>
                  </div>

                  <h3 className="mt-3 font-editorial text-2xl font-bold leading-snug text-[#1C1917] dark:text-[#F5F2EB]">
                    {sermon.title}
                  </h3>

                  <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#E4DEC9] pt-4 dark:border-[#28374B] sm:grid-cols-2">
                    <div>
                      <h4 className="text-xs font-semibold text-[#8C6239] dark:text-[#D2A36A]">
                        محور الخطبة الأولى (التقوى والموعظة)
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#57534E] dark:text-[#B4BCC8]">
                        {sermon.firstSermonSummary}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-[#1B3B5A] dark:text-[#4D88BD]">
                        محور الخطبة الثانية (الشأن المجتمعي)
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#57534E] dark:text-[#B4BCC8]">
                        {sermon.secondSermonSummary}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#E4DEC9] pt-4 dark:border-[#28374B]">
                  <span className="text-xs text-[#57534E] dark:text-[#B4BCC8]">
                    {sermon.gregorianDate}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSermon(sermon)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#1B3B5A] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#142D46] whitespace-nowrap shrink-0 dark:bg-[#4D88BD] dark:hover:bg-[#3A72A5]"
                  >
                    <BookText className="h-3.5 w-3.5" />
                    <span>قراءة مقتطفات الخطبة</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Video Detail & Chapters Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            onClick={() => setActiveVideo(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-6 dark:border-[#28374B] dark:bg-[#16202E]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#E4DEC9] pb-4 dark:border-[#28374B]">
                <div>
                  <p className="text-xs font-medium text-[#8C6239] dark:text-[#D2A36A]">
                    {activeVideo.series} · {activeVideo.episodeLabel}
                  </p>
                  <h3
                    id="video-modal-title"
                    className="mt-1 font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB]"
                  >
                    {activeVideo.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  aria-label="إغلاق النافذة"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] bg-white text-[#1C1917] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#F5F2EB]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative mt-5 aspect-[16/9] w-full overflow-hidden rounded-md border border-[#E4DEC9] dark:border-[#28374B]">
                <Image
                  src={ARCHIVE_IMAGES[activeVideo.imageKey]}
                  alt={activeVideo.title}
                  fill
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 768px) 100vw, 640px"
                  className="object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                  <a
                    href={activeVideo.youtubeSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#1B3B5A] transition-colors hover:bg-[#F3EFE6]"
                  >
                    <PlayCircle className="h-5 w-5" />
                    <span>فتح المحاضرة المرئية على يوتيوب</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#292524] dark:text-[#D5DCE4]">
                {activeVideo.description}
              </p>

              <div className="mt-5 rounded-md border border-[#E4DEC9] bg-white p-4 dark:border-[#28374B] dark:bg-[#0F1620]">
                <h4 className="text-xs font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                  الفهرس الزمني لأهم محاور المحاضرة
                </h4>
                <ul className="mt-3 divide-y divide-[#E4DEC9] dark:divide-[#28374B]">
                  {activeVideo.chapters.map((ch) => (
                    <li
                      key={ch.time}
                      className="flex items-center justify-between gap-4 py-2 text-xs"
                    >
                      <span className="text-[#292524] dark:text-[#D5DCE4]">
                        {ch.label}
                      </span>
                      <span className="font-medium text-[#8C6239] tabular-nums dark:text-[#D2A36A]">
                        {ch.time}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Friday Sermon Reader Modal with Font Size & Copy Tools */}
      <AnimatePresence>
        {activeSermon && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sermon-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            onClick={() => setActiveSermon(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-6 dark:border-[#28374B] dark:bg-[#16202E] sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#E4DEC9] pb-4 dark:border-[#28374B]">
                <div>
                  <p className="text-xs font-medium text-[#8C6239] tabular-nums dark:text-[#D2A36A]">
                    {activeSermon.number} · {activeSermon.mosque} ·{' '}
                    {activeSermon.hijriDate}
                  </p>
                  <h3
                    id="sermon-modal-title"
                    className="mt-1 font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB]"
                  >
                    {activeSermon.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSermon(null)}
                  aria-label="إغلاق النافذة"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] bg-white text-[#1C1917] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#F5F2EB]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Reader Controls */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 rounded-md border border-[#E4DEC9] bg-white p-1 dark:border-[#28374B] dark:bg-[#0F1620]">
                  {(
                    [
                      { key: 'base', label: 'حجم عادي' },
                      { key: 'lg', label: 'متوسط' },
                      { key: 'xl', label: 'كبير' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setSermonFontScale(opt.key)}
                      className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                        sermonFontScale === opt.key
                          ? 'bg-[#1B3B5A] text-white dark:bg-[#4D88BD]'
                          : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#B4BCC8]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handleCopySermon(activeSermon)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E4DEC9] bg-white px-3 py-1.5 text-xs font-medium text-[#1B3B5A] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#D2A36A]"
                >
                  {copiedSermon ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>تم نسخ نص الخطبة</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>نسخ المقتطفات</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-5 space-y-5">
                <div className="rounded-md border border-[#E4DEC9] bg-white p-4 dark:border-[#28374B] dark:bg-[#0F1620]">
                  <h4 className="text-xs font-semibold text-[#8C6239] dark:text-[#D2A36A]">
                    خلاصة الخطبتين
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#57534E] dark:text-[#B4BCC8]">
                    <strong className="text-[#1C1917] dark:text-[#F5F2EB]">
                      الأولى:{' '}
                    </strong>
                    {activeSermon.firstSermonSummary}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#57534E] dark:text-[#B4BCC8]">
                    <strong className="text-[#1C1917] dark:text-[#F5F2EB]">
                      الثانية:{' '}
                    </strong>
                    {activeSermon.secondSermonSummary}
                  </p>
                </div>

                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                    مقتطفات من نص الخطبة
                  </h4>
                  {activeSermon.fullExcerpts.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className={`font-editorial leading-[1.95] text-[#1C1917] dark:text-[#F5F2EB] ${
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
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
