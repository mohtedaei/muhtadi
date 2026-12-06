'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import {
  ARCHIVE_IMAGES,
  BIOGRAPHY_STAGES,
  INSTITUTIONS,
  MENTORS,
} from '@/lib/scholar-data';

const JOURNEY_STATIONS = [
  { city: 'المحرق', year: '١٩٦٠م', stageId: 'early-najaf' },
  { city: 'النجف الأشرف', year: '١٩٧٤م', stageId: 'early-najaf' },
  { city: 'قم ومشهد', year: '١٩٨٠م', stageId: 'exile-tabligh' },
  { city: 'الدنمارك والمهجر', year: '١٩٩٠م', stageId: 'exile-tabligh' },
  { city: 'العودة وعراد', year: '٢٠٠١م', stageId: 'return-institutions' },
];

export default function BiographySection() {
  const [activeStageId, setActiveStageId] = useState<string>(BIOGRAPHY_STAGES[0].id);
  const [marginTab, setMarginTab] = useState<'mentors' | 'institutions'>('mentors');

  const activeIndex = BIOGRAPHY_STAGES.findIndex((s) => s.id === activeStageId);
  const activeStage = BIOGRAPHY_STAGES[activeIndex] ?? BIOGRAPHY_STAGES[0];

  const handleStepStage = (dir: 'prev' | 'next') => {
    const nextIdx =
      dir === 'next'
        ? (activeIndex + 1) % BIOGRAPHY_STAGES.length
        : (activeIndex - 1 + BIOGRAPHY_STAGES.length) % BIOGRAPHY_STAGES.length;
    setActiveStageId(BIOGRAPHY_STAGES[nextIdx].id);
  };

  return (
    <section
      id="biography"
      className="border-b border-[#E4DEC9] bg-white py-16 dark:border-[#28374B] dark:bg-[#131C28] lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4DEC9] pb-6 dark:border-[#28374B] md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#8C6239] dark:text-[#D2A36A]">
              القسم الأول · التوثيق التاريخي
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#1C1917] dark:text-[#F5F2EB] sm:text-4xl">
              ٠١. السيرة الذاتية والمسيرة العلمية
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#57534E] dark:text-[#B4BCC8]">
            رحلة علمية وتبليغية امتدت من المحرق إلى النجف وقم ومشهد وأوروبا
            وشرق أفريقيا، مستندة إلى المصادر الموثقة.
          </p>
        </div>

        {/* Interactive Geographic Journey Track */}
        <div className="mt-8 overflow-x-auto rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-3 dark:border-[#28374B] dark:bg-[#16202E]">
          <div className="flex min-w-[540px] items-center justify-between gap-2">
            {JOURNEY_STATIONS.map((station, idx) => {
              const isSelected = station.stageId === activeStageId;
              return (
                <button
                  key={station.city}
                  type="button"
                  onClick={() => setActiveStageId(station.stageId)}
                  className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md px-3 py-2 text-xs transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#1B3B5A] text-white dark:bg-[#4D88BD]'
                      : 'text-[#57534E] hover:bg-[#F3EFE6] hover:text-[#1C1917] dark:text-[#B4BCC8] dark:hover:bg-[#1A2636] dark:hover:text-white'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-medium">{station.city}</span>
                  <span className="tabular-nums opacity-75">
                    ({station.year})
                  </span>
                  {idx < JOURNEY_STATIONS.length - 1 && (
                    <span className="sr-only">ثم</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Reading Canvas (70% Main Narrative / 30% Margin Notes) */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Main Biography Narrative */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="مراحل السيرة الذاتية"
                className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-1 dark:border-[#28374B] dark:bg-[#16202E]"
              >
                {BIOGRAPHY_STAGES.map((stage) => {
                  const isActive = stage.id === activeStageId;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveStageId(stage.id)}
                      className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5A] ${
                        isActive
                          ? 'bg-[#1B3B5A] text-white dark:bg-[#4D88BD]'
                          : 'text-[#57534E] hover:bg-[#F3EFE6] hover:text-[#1C1917] dark:text-[#B4BCC8] dark:hover:bg-[#1A2636]'
                      }`}
                    >
                      {stage.period}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStepStage('prev')}
                  aria-label="المرحلة السابقة"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] bg-white text-[#1C1917] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#F5F2EB]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepStage('next')}
                  aria-label="المرحلة التالية"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] bg-white text-[#1C1917] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#F5F2EB]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.article
                key={activeStage.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#8C6239] tabular-nums dark:text-[#D2A36A]">
                  <span>{activeStage.period}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeStage.location}</span>
                </div>

                <h3 className="mt-2 font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB] sm:text-3xl">
                  {activeStage.title}
                </h3>

                <p className="mt-5 max-w-[68ch] text-base leading-[1.9] text-[#292524] dark:text-[#D5DCE4]">
                  {activeStage.summary}
                </p>

                <div className="mt-7 border-t border-[#E4DEC9] pt-6 dark:border-[#28374B]">
                  <h4 className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                    أبرز المعالم والمنجزات في هذه المرحلة
                  </h4>
                  <ul className="mt-4 space-y-3">
                    {activeStage.highlights.map((item, idx) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-relaxed text-[#57534E] dark:text-[#B4BCC8]"
                      >
                        <span className="mt-0.5 font-editorial text-base font-bold text-[#8C6239] tabular-nums dark:text-[#D2A36A]">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            </AnimatePresence>

            {/* Archival Seminary Visual */}
            <figure className="mt-8 overflow-hidden rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-3 dark:border-[#28374B] dark:bg-[#16202E]">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-md">
                <Image
                  src={ARCHIVE_IMAGES.najafSeminary}
                  alt="أروقة الحوزة العلمية التي تمثل رحلة التحصيل العلمي في النجف الأشرف وقم ومشهد"
                  fill
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-2.5 px-1 font-editorial text-xs text-[#57534E] dark:text-[#B4BCC8]">
                لوحة أرشيفية — الحواضر العلمية التي تلقّى فيها سماحة الشيخ دروسه الحوزوية بين النجف وقم ومشهد.
              </figcaption>
            </figure>
          </div>

          {/* Margin Column: Mentors & Institutions Directory */}
          <aside className="lg:col-span-5">
            <div className="rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-6 dark:border-[#28374B] dark:bg-[#16202E]">
              <div className="flex items-center justify-between gap-2 border-b border-[#E4DEC9] pb-4 dark:border-[#28374B]">
                <div className="flex items-center gap-1 rounded-md border border-[#E4DEC9] bg-white p-1 dark:border-[#28374B] dark:bg-[#1A2636]">
                  <button
                    type="button"
                    onClick={() => setMarginTab('mentors')}
                    className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      marginTab === 'mentors'
                        ? 'bg-[#1B3B5A] text-white dark:bg-[#4D88BD]'
                        : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#B4BCC8] dark:hover:text-white'
                    }`}
                  >
                    المشايخ والأساتذة
                  </button>
                  <button
                    type="button"
                    onClick={() => setMarginTab('institutions')}
                    className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      marginTab === 'institutions'
                        ? 'bg-[#1B3B5A] text-white dark:bg-[#4D88BD]'
                        : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#B4BCC8] dark:hover:text-white'
                    }`}
                  >
                    المؤسسات المؤسَّسة
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {marginTab === 'mentors' ? (
                  <motion.dl
                    key="mentors"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="mt-4 divide-y divide-[#E4DEC9] dark:divide-[#28374B]"
                  >
                    {MENTORS.map((mentor) => (
                      <div key={mentor.name} className="py-3.5 first:pt-1 last:pb-1">
                        <dt className="font-editorial text-lg font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                          {mentor.name}
                        </dt>
                        <dd className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#57534E] tabular-nums dark:text-[#B4BCC8]">
                          <span>{mentor.hawza}</span>
                          <span aria-hidden="true">·</span>
                          <span>{mentor.subjects}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#8C6239] dark:text-[#D2A36A]">
                            {mentor.period}
                          </span>
                        </dd>
                      </div>
                    ))}
                  </motion.dl>
                ) : (
                  <motion.dl
                    key="institutions"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="mt-4 divide-y divide-[#E4DEC9] dark:divide-[#28374B]"
                  >
                    {INSTITUTIONS.map((inst) => (
                      <div key={inst.name} className="py-4 first:pt-1 last:pb-1">
                        <dt className="font-editorial text-lg font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                          {inst.name}
                        </dt>
                        <dd className="mt-1 text-xs font-medium text-[#8C6239] dark:text-[#D2A36A]">
                          {inst.location}
                        </dd>
                        <dd className="mt-1.5 text-sm leading-relaxed text-[#57534E] dark:text-[#B4BCC8]">
                          {inst.role}
                        </dd>
                      </div>
                    ))}
                  </motion.dl>
                )}
              </AnimatePresence>

              {/* Quick Identity Accession Card */}
              <div className="mt-6 border-t border-[#E4DEC9] pt-5 dark:border-[#28374B]">
                <h4 className="text-xs font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                  البطاقة التعريفية المختصرة
                </h4>
                <dl className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E] dark:text-[#B4BCC8]">الاسم الكامل</dt>
                    <dd className="font-medium text-[#1C1917] dark:text-[#F5F2EB]">
                      عبدالعظيم غلوم عباس المهتدي
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E] dark:text-[#B4BCC8]">تاريخ الميلاد</dt>
                    <dd className="font-medium text-[#1C1917] tabular-nums dark:text-[#F5F2EB]">
                      ٢١ شوال ١٣٧٩هـ / ١٨ أبريل ١٩٦٠م
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E] dark:text-[#B4BCC8]">مسقط الرأس</dt>
                    <dd className="font-medium text-[#1C1917] dark:text-[#F5F2EB]">
                      المحرق — مملكة البحرين
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E] dark:text-[#B4BCC8]">التخصص</dt>
                    <dd className="font-medium text-[#1C1917] dark:text-[#F5F2EB]">
                      الخطابة، التفسير، الفكر والأخلاق
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
