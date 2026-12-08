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
import scholarRooftopImg from '@/src/assets/images/scholar_rooftop_restored_1796743146982.jpg';
import scholarReadingImg from '@/src/assets/images/scholar_reading_restored_1796769825888.jpg';
import scholarWritingImg from '@/src/assets/images/scholar_writing_cleanbox_1796770433858.jpg';

const JOURNEY_STATIONS = [
  {
    city: 'المحرق',
    year: '١٩٦٠م',
    stageId: 'early-najaf',
    image: scholarRooftopImg,
    caption: 'النجف الأشرف - رحلة طلب العلم منذ الصغر',
  },
  {
    city: 'النجف الأشرف',
    year: '١٩٧٤م',
    stageId: 'early-najaf',
    image: ARCHIVE_IMAGES.najafSeminary,
    caption: 'حوزة النجف الأشرف — الهجرة المبكرة لطلب العلوم الدينية',
  },
  {
    city: 'قم ومشهد',
    year: '١٩٨٠م',
    stageId: 'exile-tabligh',
    image: scholarReadingImg,
    caption: 'حوزتا قم المقدسة ومشهد — دروس البحث الخارج والعقائد والمعارف',
  },
  {
    city: 'المهجر والتبليغ',
    year: '١٩٩٠م',
    stageId: 'exile-tabligh',
    image: ARCHIVE_IMAGES.manuscriptBooks,
    caption: 'الدنمارك والهند وكينيا وسوريا — رحلات التبليغ وتأليف كتب المغتربين',
  },
  {
    city: 'عراد والعودة',
    year: '٢٠٠١م',
    stageId: 'return-institutions',
    image: scholarWritingImg,
    caption: 'العودة إلى البحرين وتأسيس حوزة خاتم الأنبياء ومكتبة غريب الطف',
  },
];

export default function BiographySection() {
  const [activeStationIdx, setActiveStationIdx] = useState(0);
  const [marginTab, setMarginTab] = useState<'mentors' | 'institutions'>('mentors');

  const activeStation = JOURNEY_STATIONS[activeStationIdx];
  const activeStage =
    BIOGRAPHY_STAGES.find((s) => s.id === activeStation.stageId) ??
    BIOGRAPHY_STAGES[0];
  const stageIndex = BIOGRAPHY_STAGES.findIndex((s) => s.id === activeStage.id);

  const handleSelectStage = (stageId: string) => {
    const idx = JOURNEY_STATIONS.findIndex((st) => st.stageId === stageId);
    if (idx !== -1) setActiveStationIdx(idx);
  };

  const handleStepStage = (dir: 'prev' | 'next') => {
    const nextIdx =
      dir === 'next'
        ? (stageIndex + 1) % BIOGRAPHY_STAGES.length
        : (stageIndex - 1 + BIOGRAPHY_STAGES.length) % BIOGRAPHY_STAGES.length;
    handleSelectStage(BIOGRAPHY_STAGES[nextIdx].id);
  };

  return (
    <section
      id="biography"
      className="border-b border-[#D6CBB4] bg-[#EFE8DA] py-11 text-[#1C1917] sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#D6CBB4] pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold text-[#8C6239]">
              القسم الأول · التوثيق التاريخي والمسيرة الحوزوية
            </p>
            <h2 className="mt-1.5 font-editorial text-2xl font-bold text-[#1C1917] sm:text-4xl">
              ٠١. السيرة الذاتية ومحطات الرحلة
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#44403C]">
            اضغط على أي محطة جغرافية لاستعراض تفاصيل تلك الحقبة ومشاهدتها عبر
            الأرشيف الوثائقي.
          </p>
        </div>

        {/* Interactive 5-Station Geographic Journey Rail */}
        <div className="mt-6 grid grid-cols-2 gap-2 sm:mt-8 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-5">
          {JOURNEY_STATIONS.map((station, idx) => {
            const isSelected = idx === activeStationIdx;
            const isLast = idx === JOURNEY_STATIONS.length - 1;
            return (
              <button
                key={station.city}
                type="button"
                onClick={() => setActiveStationIdx(idx)}
                className={`flex cursor-pointer flex-col items-start rounded-lg border p-3 text-right transition-all duration-150 sm:p-3.5 ${
                  isLast ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  isSelected
                    ? 'border-[#0F2336] bg-[#0F2336] text-[#F8F4EC] shadow-md'
                    : 'border-[#D6CBB4] bg-[#F7F3EA] text-[#1C1917] hover:border-[#8C6239] hover:bg-white'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2 text-xs">
                  <MapPin
                    className={`h-3.5 w-3.5 ${
                      isSelected ? 'text-[#E2B974]' : 'text-[#8C6239]'
                    }`}
                  />
                  <span
                    className={`tabular-nums font-medium ${
                      isSelected ? 'text-[#E2B974]' : 'text-[#8C6239]'
                    }`}
                  >
                    {station.year}
                  </span>
                </div>
                <div className="mt-2 font-editorial text-base font-bold sm:text-lg">
                  {station.city}
                </div>
              </button>
            );
          })}
        </div>

        {/* Main Content Grid */}
        <div className="mt-7 grid grid-cols-1 gap-7 sm:mt-10 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Narrative & Dynamic Landmark Visual */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="مراحل السيرة الذاتية"
                className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#D6CBB4] bg-[#F7F3EA] p-1"
              >
                {BIOGRAPHY_STAGES.map((stage) => {
                  const isActive = stage.id === activeStage.id;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectStage(stage.id)}
                      className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 tabular-nums ${
                        isActive
                          ? 'bg-[#0F2336] text-white'
                          : 'text-[#44403C] hover:bg-[#EFE8DA] hover:text-[#1C1917]'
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
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#D6CBB4] bg-[#F7F3EA] text-[#1C1917] hover:bg-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepStage('next')}
                  aria-label="المرحلة التالية"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#D6CBB4] bg-[#F7F3EA] text-[#1C1917] hover:bg-white"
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
                className="mt-5 rounded-lg border border-[#D6CBB4] bg-[#F8F4EB] p-4 sm:mt-6 sm:p-7"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#8C6239] tabular-nums">
                  <span>{activeStage.period}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeStage.location}</span>
                </div>

                <h3 className="mt-2 font-editorial text-xl font-bold text-[#1C1917] sm:text-3xl">
                  {activeStage.title}
                </h3>

                <p className="mt-3 text-sm leading-[1.85] text-[#292524] sm:mt-4 sm:text-base sm:leading-[1.9]">
                  {activeStage.summary}
                </p>

                <div className="mt-6 border-t border-[#D6CBB4] pt-5">
                  <h4 className="text-sm font-semibold text-[#1C1917]">
                    أبرز المعالم والمنجزات
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {activeStage.highlights.map((item, idx) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-relaxed text-[#44403C]"
                      >
                        <span className="mt-0.5 font-editorial text-base font-bold text-[#8C6239] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            </AnimatePresence>

            {/* Dynamic Station Photograph */}
            <figure className="mt-6 overflow-hidden rounded-lg border border-[#D6CBB4] bg-[#0F2336] p-3 text-[#F8F4EC]">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStation.city}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="relative h-full w-full"
                  >
                    <Image
                      src={activeStation.image}
                      alt={activeStation.caption}
                      fill
                      referrerPolicy="no-referrer"
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover object-top"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
              <figcaption className="mt-2.5 px-1 font-editorial text-sm text-[#E2B974]">
                {activeStation.caption}
              </figcaption>
            </figure>
          </div>

          {/* Deep Lapis Margin Directory */}
          <aside className="lg:col-span-5">
            <div className="rounded-lg border border-[#C89B54]/35 bg-[#0F2336] p-4 text-[#F8F4EC] shadow-md sm:p-6">
              <div className="flex items-center justify-between gap-2 border-b border-[#C89B54]/20 pb-4">
                <div className="flex flex-wrap items-center gap-1 rounded-md border border-[#C89B54]/25 bg-[#0A1622] p-1">
                  <button
                    type="button"
                    onClick={() => setMarginTab('mentors')}
                    className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:px-3.5 ${
                      marginTab === 'mentors'
                        ? 'bg-[#C89B54] text-[#0A1622] font-semibold'
                        : 'text-[#D5CEC0] hover:text-white'
                    }`}
                  >
                    المشايخ والأساتذة
                  </button>
                  <button
                    type="button"
                    onClick={() => setMarginTab('institutions')}
                    className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:px-3.5 ${
                      marginTab === 'institutions'
                        ? 'bg-[#C89B54] text-[#0A1622] font-semibold'
                        : 'text-[#D5CEC0] hover:text-white'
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
                    className="mt-4 divide-y divide-[#C89B54]/15"
                  >
                    {MENTORS.map((mentor) => (
                      <div key={mentor.name} className="py-3.5 first:pt-1 last:pb-1">
                        <dt className="font-editorial text-lg font-bold text-[#F8F4EC]">
                          {mentor.name}
                        </dt>
                        <dd className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#D5CEC0] tabular-nums">
                          <span>{mentor.hawza}</span>
                          <span aria-hidden="true">·</span>
                          <span>{mentor.subjects}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#E2B974]">{mentor.period}</span>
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
                    className="mt-4 divide-y divide-[#C89B54]/15"
                  >
                    {INSTITUTIONS.map((inst) => (
                      <div key={inst.name} className="py-4 first:pt-1 last:pb-1">
                        <dt className="font-editorial text-lg font-bold text-[#F8F4EC]">
                          {inst.name}
                        </dt>
                        <dd className="mt-1 text-xs font-medium text-[#E2B974]">
                          {inst.location}
                        </dd>
                        <dd className="mt-1.5 text-sm leading-relaxed text-[#D5CEC0]">
                          {inst.role}
                        </dd>
                      </div>
                    ))}
                  </motion.dl>
                )}
              </AnimatePresence>

              <div className="mt-6 border-t border-[#C89B54]/20 pt-5">
                <h4 className="text-xs font-semibold text-[#E2B974]">
                  البطاقة التعريفية المختصرة
                </h4>
                <dl className="mt-3 space-y-2 text-xs">
                  <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5">
                    <dt className="text-[#D5CEC0]">الاسم الكامل</dt>
                    <dd className="font-medium text-[#F8F4EC]">
                      الشيخ عبدالعظيم المهتدي البحراني
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5">
                    <dt className="text-[#D5CEC0]">تاريخ الميلاد</dt>
                    <dd className="font-medium text-[#F8F4EC] tabular-nums">
                      ٢١ شوال ١٣٧٩هـ / ١٨ أبريل ١٩٦٠م
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5">
                    <dt className="text-[#D5CEC0]">مسقط الرأس</dt>
                    <dd className="font-medium text-[#F8F4EC]">
                      المحرق — مملكة البحرين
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
