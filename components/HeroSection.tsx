'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowDownLeft, BookOpen } from 'lucide-react';
import { ARCHIVE_IMAGES } from '@/lib/scholar-data';

const SCHOLARLY_STATS = [
  { value: '١٩٦٠م / ١٣٧٩هـ', label: 'المولد في مدينة المحرق' },
  { value: '+١٠٠ مصنّف', label: 'في الفكر والتفسير والتراجم' },
  { value: '٥٠+ عاماً', label: 'في الحوزة والمنبر والتبليغ' },
  { value: '٤ حوزات', label: 'النجف وقم ومشهد والبحرين' },
];

export default function HeroSection() {
  return (
    <section className="border-b border-[#E4DEC9] bg-[#FBF9F5]">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Intro Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-7"
          >
            <div>
              <p className="text-xs font-medium text-[#8C6239]">
                الأرشيف العلمي والتبليغي · المحرق — مملكة البحرين
              </p>

              <h1 className="mt-4 font-editorial text-4xl font-bold leading-[1.3] text-[#1C1917] [text-wrap:balance] sm:text-5xl lg:text-[3.35rem]">
                سماحة العلامة الشيخ عبدالعظيم المهتدي البحراني
              </h1>

              <div className="my-6 h-px w-full bg-[#E4DEC9]" />

              <p className="max-w-2xl text-base leading-[1.85] text-[#57534E] sm:text-[17px]">
                عالم دين، ومؤلف، وخطيب منبري وباحث إسلامي بحريني. كرّس مسيرته العلمية
                الممتدة لأكثر من خمسة عقود بين حوزات النجف الأشرف وقم ومشهد والبحرين
                في التأليف المعرفي، وإحياء المنبر الحسيني وخطب الجمعة، وتأسيس المراكز
                القرآنية والعلمية.
              </p>

              <blockquote className="mt-6 border-y border-[#E4DEC9] py-4 font-editorial text-xl leading-relaxed text-[#1C1917] sm:text-2xl">
                «الانتماء الصادق لمدرسة أهل البيت عليهم السلام تكليف أخلاقي وعلمي
                يُترجم بالصدق والأمانة وحسن التعايش وصيانة كرامة الإنسان.»
              </blockquote>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#books"
                className="inline-flex items-center gap-2 rounded-md bg-[#1B3B5A] px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#142D46] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5A] focus-visible:ring-offset-2"
              >
                <BookOpen className="h-4 w-4" />
                <span>تصفح المكتبة والمؤلفات</span>
              </a>

              <a
                href="#biography"
                className="inline-flex items-center gap-2 rounded-md border border-[#D6CEBE] bg-white px-6 py-3 text-sm font-medium text-[#1C1917] transition-colors duration-150 hover:bg-[#F3EFE6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5A]"
              >
                <span>قراءة السيرة الذاتية</span>
                <ArrowDownLeft className="h-4 w-4 text-[#8C6239]" />
              </a>
            </div>
          </motion.div>

          {/* Archival Portrait Frame */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:col-span-5"
          >
            <div className="relative flex-1 overflow-hidden rounded-lg border border-[#E4DEC9] bg-[#F3EFE6] p-3">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-md bg-[#EBE6DF] lg:h-full lg:min-h-[460px]">
                <Image
                  src={ARCHIVE_IMAGES.scholarPortrait}
                  alt="صورة أرشيفية لسماحة العلامة الشيخ عبدالعظيم المهتدي البحراني في رحاب المكتبة العلمية"
                  fill
                  priority
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-5">
                  <p className="font-editorial text-base font-medium text-white">
                    الشيخ عبدالعظيم غلوم المهتدي البحراني
                  </p>
                  <p className="mt-0.5 text-xs text-stone-200">
                    بورتريه أرشيفي · المكتبة العلمية بالمحرق
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Scholarly Record Strip */}
        <div className="mt-10 grid grid-cols-2 divide-y divide-[#E4DEC9] rounded-lg border border-[#E4DEC9] bg-white sm:grid-cols-4 sm:divide-x sm:divide-x-reverse sm:divide-y-0">
          {SCHOLARLY_STATS.map((stat) => (
            <div key={stat.label} className="px-5 py-4">
              <div className="font-editorial text-xl font-bold text-[#1B3B5A] tabular-nums sm:text-2xl">
                {stat.value}
              </div>
              <div className="mt-1 text-xs text-[#57534E]">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
