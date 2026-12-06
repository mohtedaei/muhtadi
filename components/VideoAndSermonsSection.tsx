'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { BookText, Clock, ExternalLink, PlayCircle, X } from 'lucide-react';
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

  return (
    <>
      {/* SECTION 03: YOUTUBE VIDEO LECTURES */}
      <section id="media" className="border-b border-[#E4DEC9] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E4DEC9] pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium text-[#8C6239]">
                القسم الثالث · مستخرج من القنوات الدينية على يوتيوب
              </p>
              <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#1C1917] sm:text-4xl">
                ٠٣. المرئيات والمجالس المسجلة (يوتيوب)
              </h2>
            </div>

            <a
              href="https://www.youtube.com/results?search_query=%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D8%A7%D9%86%D9%8A"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 self-start rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#1B3B5A] transition-colors hover:bg-[#F3EFE6] whitespace-nowrap shrink-0 md:self-auto"
            >
              <span>تصفح القناة على يوتيوب</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Series Filter Tabs */}
          <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-1.5">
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
                      : 'text-[#57534E] hover:bg-[#F3EFE6] hover:text-[#1C1917]'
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
              <article
                key={video.id}
                className="flex flex-col overflow-hidden rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] transition-colors hover:border-[#D6CEBE]"
              >
                <button
                  type="button"
                  onClick={() => setActiveVideo(video)}
                  className="group relative aspect-[16/9] w-full cursor-pointer overflow-hidden bg-[#EBE6DF] text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5A]"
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
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#8C6239]">
                      <span>{video.series}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#57534E]">{video.channel}</span>
                    </div>
                    <h3 className="mt-2 font-editorial text-xl font-bold leading-snug text-[#1C1917]">
                      {video.title}
                    </h3>
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#57534E]">
                      {video.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E4DEC9] pt-4">
                    <button
                      type="button"
                      onClick={() => setActiveVideo(video)}
                      className="cursor-pointer text-xs font-semibold text-[#1B3B5A] hover:underline"
                    >
                      عرض الفهرس والتفاصيل
                    </button>
                    <a
                      href={video.youtubeSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E] hover:text-[#1C1917]"
                    >
                      <span>مشاهدة على يوتيوب</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 04: FRIDAY SERMONS */}
      <section
        id="friday-sermons"
        className="border-b border-[#E4DEC9] bg-[#F3EFE6]/55 py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E4DEC9] pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium text-[#8C6239]">
                القسم الرابع · منبر المحرق والوعظ الأسبوعي
              </p>
              <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#1C1917] sm:text-4xl">
                ٠٤. أرشيف خطب الجمعة
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#57534E]">
              مختارات موثقة من الخطب الأولى والثانية في التزكية والأخلاق العامة
              وشؤون الأسرة والسلم الأهلي.
            </p>
          </div>

          {/* Sermon Topic Filter */}
          <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E4DEC9] bg-white p-1.5">
            {SERMON_TOPICS.map((topic) => {
              const active = selectedTopic === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setSelectedTopic(topic)}
                  className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1B3B5A] text-white'
                      : 'text-[#57534E] hover:bg-[#F3EFE6] hover:text-[#1C1917]'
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
                className="flex flex-col justify-between rounded-lg border border-[#E4DEC9] bg-white p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] tabular-nums">
                    <span className="font-semibold text-[#1B3B5A]">
                      {sermon.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{sermon.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sermon.mosque}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#8C6239]">{sermon.hijriDate}</span>
                  </div>

                  <h3 className="mt-3 font-editorial text-2xl font-bold leading-snug text-[#1C1917]">
                    {sermon.title}
                  </h3>

                  <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#E4DEC9] pt-4 sm:grid-cols-2">
                    <div>
                      <h4 className="text-xs font-semibold text-[#8C6239]">
                        محور الخطبة الأولى (التقوى والموعظة)
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                        {sermon.firstSermonSummary}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-[#1B3B5A]">
                        محور الخطبة الثانية (الشأن المجتمعي)
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                        {sermon.secondSermonSummary}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#E4DEC9] pt-4">
                  <span className="text-xs text-[#57534E]">
                    {sermon.gregorianDate}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSermon(sermon)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#1B3B5A] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#142D46] whitespace-nowrap shrink-0"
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
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E4DEC9] pb-4">
              <div>
                <p className="text-xs font-medium text-[#8C6239]">
                  {activeVideo.series} · {activeVideo.episodeLabel}
                </p>
                <h3
                  id="video-modal-title"
                  className="mt-1 font-editorial text-2xl font-bold text-[#1C1917]"
                >
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="إغلاق النافذة"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] bg-white text-[#1C1917] hover:bg-[#F3EFE6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative mt-5 aspect-[16/9] w-full overflow-hidden rounded-md border border-[#E4DEC9]">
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

            <p className="mt-5 text-sm leading-relaxed text-[#292524]">
              {activeVideo.description}
            </p>

            <div className="mt-5 rounded-md border border-[#E4DEC9] bg-white p-4">
              <h4 className="text-xs font-semibold text-[#1C1917]">
                الفهرس الزمني لأهم محاور المحاضرة
              </h4>
              <ul className="mt-3 divide-y divide-[#E4DEC9]">
                {activeVideo.chapters.map((ch) => (
                  <li
                    key={ch.time}
                    className="flex items-center justify-between gap-4 py-2 text-xs"
                  >
                    <span className="text-[#292524]">{ch.label}</span>
                    <span className="font-medium text-[#8C6239] tabular-nums">
                      {ch.time}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Friday Sermon Reader Modal */}
      {activeSermon && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sermon-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setActiveSermon(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E4DEC9] pb-4">
              <div>
                <p className="text-xs font-medium text-[#8C6239] tabular-nums">
                  {activeSermon.number} · {activeSermon.mosque} ·{' '}
                  {activeSermon.hijriDate}
                </p>
                <h3
                  id="sermon-modal-title"
                  className="mt-1 font-editorial text-2xl font-bold text-[#1C1917]"
                >
                  {activeSermon.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveSermon(null)}
                aria-label="إغلاق النافذة"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] bg-white text-[#1C1917] hover:bg-[#F3EFE6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 space-y-5">
              <div className="rounded-md border border-[#E4DEC9] bg-white p-4">
                <h4 className="text-xs font-semibold text-[#8C6239]">
                  خلاصة الخطبتين
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                  <strong className="text-[#1C1917]">الأولى: </strong>
                  {activeSermon.firstSermonSummary}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                  <strong className="text-[#1C1917]">الثانية: </strong>
                  {activeSermon.secondSermonSummary}
                </p>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-[#1C1917]">
                  مقتطفات من نص الخطبة
                </h4>
                {activeSermon.fullExcerpts.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="font-editorial text-lg leading-[1.95] text-[#1C1917]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
