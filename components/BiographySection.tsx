'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  ARCHIVE_IMAGES,
  BIOGRAPHY_STAGES,
  INSTITUTIONS,
  MENTORS,
} from '@/lib/scholar-data';

export default function BiographySection() {
  const [activeStageId, setActiveStageId] = useState<string>(BIOGRAPHY_STAGES[0].id);
  const [marginTab, setMarginTab] = useState<'mentors' | 'institutions'>('mentors');

  const activeStage =
    BIOGRAPHY_STAGES.find((stage) => stage.id === activeStageId) ?? BIOGRAPHY_STAGES[0];

  return (
    <section id="biography" className="border-b border-[#E4DEC9] bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4DEC9] pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#8C6239]">
              القسم الأول · التوثيق التاريخي
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#1C1917] sm:text-4xl">
              ٠١. السيرة الذاتية والمسيرة العلمية
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#57534E]">
            محطات التحصيل الحوزوي والتبليغ والمنفى والعودة، استناداً إلى المصادر
            التاريخية والتراجم الموثقة لسماحته.
          </p>
        </div>

        {/* Asymmetric Reading Canvas (70% Main Narrative / 30% Margin Notes) */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Main Biography Narrative */}
          <div className="lg:col-span-7">
            {/* Timeline Stage Selector */}
            <div
              role="tablist"
              aria-label="مراحل السيرة الذاتية"
              className="flex flex-wrap items-center gap-2 rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-1.5"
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
                    className={`cursor-pointer rounded-md px-4 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5A] ${
                      isActive
                        ? 'bg-[#1B3B5A] text-white'
                        : 'text-[#57534E] hover:bg-[#F3EFE6] hover:text-[#1C1917]'
                    }`}
                  >
                    {stage.period}
                  </button>
                );
              })}
            </div>

            <article className="mt-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#8C6239] tabular-nums">
                <span>{activeStage.period}</span>
                <span aria-hidden="true">·</span>
                <span>{activeStage.location}</span>
              </div>

              <h3 className="mt-2 font-editorial text-2xl font-bold text-[#1C1917] sm:text-3xl">
                {activeStage.title}
              </h3>

              <p className="mt-5 max-w-[68ch] text-base leading-[1.9] text-[#292524]">
                {activeStage.summary}
              </p>

              <div className="mt-7 border-t border-[#E4DEC9] pt-6">
                <h4 className="text-sm font-semibold text-[#1C1917]">
                  أبرز المعالم والمنجزات في هذه المرحلة
                </h4>
                <ul className="mt-4 space-y-3">
                  {activeStage.highlights.map((item, idx) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[#57534E]"
                    >
                      <span className="mt-0.5 font-editorial text-base font-bold text-[#8C6239] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            {/* Archival Seminary Visual */}
            <figure className="mt-8 overflow-hidden rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-3">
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
              <figcaption className="mt-2.5 px-1 font-editorial text-xs text-[#57534E]">
                لوحة أرشيفية — الحواضر العلمية التي تلقّى فيها سماحة الشيخ دروسه الحوزوية بين النجف وقم ومشهد.
              </figcaption>
            </figure>
          </div>

          {/* Margin Column: Mentors & Institutions Directory */}
          <aside className="lg:col-span-5">
            <div className="rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-6">
              <div className="flex items-center justify-between gap-2 border-b border-[#E4DEC9] pb-4">
                <div className="flex items-center gap-1 rounded-md border border-[#E4DEC9] bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setMarginTab('mentors')}
                    className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      marginTab === 'mentors'
                        ? 'bg-[#1B3B5A] text-white'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    المشايخ والأساتذة
                  </button>
                  <button
                    type="button"
                    onClick={() => setMarginTab('institutions')}
                    className={`cursor-pointer rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      marginTab === 'institutions'
                        ? 'bg-[#1B3B5A] text-white'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    المؤسسات المؤسَّسة
                  </button>
                </div>
              </div>

              {marginTab === 'mentors' ? (
                <dl className="mt-4 divide-y divide-[#E4DEC9]">
                  {MENTORS.map((mentor) => (
                    <div key={mentor.name} className="py-3.5 first:pt-1 last:pb-1">
                      <dt className="font-editorial text-lg font-bold text-[#1C1917]">
                        {mentor.name}
                      </dt>
                      <dd className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#57534E] tabular-nums">
                        <span>{mentor.hawza}</span>
                        <span aria-hidden="true">·</span>
                        <span>{mentor.subjects}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#8C6239]">{mentor.period}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <dl className="mt-4 divide-y divide-[#E4DEC9]">
                  {INSTITUTIONS.map((inst) => (
                    <div key={inst.name} className="py-4 first:pt-1 last:pb-1">
                      <dt className="font-editorial text-lg font-bold text-[#1C1917]">
                        {inst.name}
                      </dt>
                      <dd className="mt-1 text-xs font-medium text-[#8C6239]">
                        {inst.location}
                      </dd>
                      <dd className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                        {inst.role}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              {/* Quick Identity Accession Card */}
              <div className="mt-6 border-t border-[#E4DEC9] pt-5">
                <h4 className="text-xs font-semibold text-[#1C1917]">
                  البطاقة التعريفية المختصرة
                </h4>
                <dl className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E]">الاسم الكامل</dt>
                    <dd className="font-medium text-[#1C1917]">
                      عبدالعظيم غلوم عباس المهتدي
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E]">تاريخ الميلاد</dt>
                    <dd className="font-medium text-[#1C1917] tabular-nums">
                      ٢١ شوال ١٣٧٩هـ / ١٨ أبريل ١٩٦٠م
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E]">مسقط الرأس</dt>
                    <dd className="font-medium text-[#1C1917]">المحرق — مملكة البحرين</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E]">التخصص</dt>
                    <dd className="font-medium text-[#1C1917]">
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
