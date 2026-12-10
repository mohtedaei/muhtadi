'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { GalleryCategory } from '@/lib/cms-types';
import { resolveArchiveImage } from '@/lib/image-registry';
import ArchivePicture from './ArchivePicture';
import { useScholar } from './ScholarProviders';

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'الكل',
  'بورتريه',
  'العمارة والمساجد',
  'المكتبة والمخطوطات',
];

export default function GallerySection() {
  const { cms } = useScholar();
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>('الكل');
  const [featuredId, setFeaturedId] = useState<string>('');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const galleryItems = cms.gallery;

  const filteredItems = useMemo(() => {
    return galleryItems.filter(
      (item) => selectedCategory === 'الكل' || item.category === selectedCategory
    );
  }, [galleryItems, selectedCategory]);

  const activeShowcase =
    filteredItems.find((i) => i.id === featuredId) ??
    filteredItems[0] ??
    galleryItems[0];

  const handleNavigate = useCallback(
    (dir: 'prev' | 'next') => {
      if (!activeShowcase || filteredItems.length === 0) return;
      const idx = filteredItems.findIndex((i) => i.id === activeShowcase.id);
      if (idx === -1) return;
      const nextIdx =
        dir === 'next'
          ? (idx + 1) % filteredItems.length
          : (idx - 1 + filteredItems.length) % filteredItems.length;
      setZoomed(false);
      setFeaturedId(filteredItems[nextIdx].id);
    },
    [activeShowcase, filteredItems]
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') handleNavigate('next');
      if (e.key === 'ArrowRight') handleNavigate('prev');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, handleNavigate]);

  return (
    <section
      id="gallery"
      className="border-b border-[#C89B54]/20 bg-[#101318] py-11 text-[#F8F4EC] sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#E2B974]">
              القسم السادس · التوثيق البصري والصور الأرشيفية
            </p>
            <h2 className="mt-1.5 font-editorial text-2xl font-bold text-white sm:text-4xl">
              ٠٦. رواق الصور والمعالم العلمية
            </h2>
          </div>

          <a
            href="https://www.google.com/search?tbm=isch&q=%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D8%A7%D9%86%D9%8A"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-md border border-[#C89B54]/35 bg-[#191E26] px-4 py-2 text-xs font-medium text-[#E2B974] transition-colors hover:border-[#C89B54] whitespace-nowrap shrink-0 md:self-auto"
          >
            <span>بحث الصور في قوقل</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-[#171B22] p-1.5">
          {GALLERY_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#C89B54] text-[#0A1622] font-semibold'
                    : 'text-[#D5CEC0] hover:bg-white/5 hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Featured Exhibition Stage */}
        {activeShowcase && (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="overflow-hidden rounded-lg border border-white/10 bg-[#171B22] p-3 lg:col-span-8">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-md bg-black">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeShowcase.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="relative h-full w-full"
                >
                  <ArchivePicture
                    src={resolveArchiveImage(
                      activeShowcase.imageKey,
                      activeShowcase.customImageUrl
                    )}
                    alt={activeShowcase.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className={`object-cover ${
                      activeShowcase.focusTop ? 'object-top' : 'object-center'
                    }`}
                  />
                </motion.div>
              </AnimatePresence>

              <button
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setLightboxOpen(true);
                }}
                aria-label="عرض اللوحة بملء الشاشة"
                className="absolute left-3 top-3 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-black/70 px-3 text-xs font-medium text-white backdrop-blur-xs transition-colors hover:bg-black"
              >
                <Maximize2 className="h-3.5 w-3.5 text-[#E2B974]" />
                <span>تكبير ومعاينة</span>
              </button>
            </div>

            <div className="mt-4 flex flex-col justify-between gap-4 px-1 pb-1 sm:flex-row sm:items-end sm:px-2">
              <div>
                <div className="text-xs font-semibold text-[#E2B974]">
                  {activeShowcase.figureNumber} · {activeShowcase.location}
                </div>
                <h3 className="mt-1 font-editorial text-xl font-bold text-white sm:text-2xl">
                  {activeShowcase.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#D5CEC0] sm:text-sm">
                  {activeShowcase.caption}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNavigate('prev')}
                  aria-label="اللوحة السابقة"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-[#101318] text-white hover:border-[#C89B54]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate('next')}
                  aria-label="اللوحة التالية"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-[#101318] text-white hover:border-[#C89B54]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Exhibition Thumbnails */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-4 lg:max-h-[580px] lg:grid-cols-1 lg:gap-3 lg:overflow-y-auto lg:pl-1.5">
            {filteredItems.map((item) => {
              const isSelected = item.id === activeShowcase.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFeaturedId(item.id)}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-2.5 text-right transition-all duration-150 ${
                    isSelected
                      ? 'border-[#C89B54] bg-[#1F252F]'
                      : 'border-white/10 bg-[#171B22] hover:border-white/25'
                  }`}
                >
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded bg-black">
                    <ArchivePicture
                      src={resolveArchiveImage(item.imageKey, item.customImageUrl)}
                      alt={item.title}
                      fill
                      sizes="80px"
                      className={`object-cover ${
                        item.focusTop ? 'object-top' : 'object-center'
                      }`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-medium text-[#E2B974]">
                      {item.figureNumber}
                    </div>
                    <div className="mt-0.5 line-clamp-1 font-editorial text-base font-bold text-white">
                      {item.title}
                    </div>
                    <div className="truncate text-[11px] text-[#D5CEC0]">
                      {item.location}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxOpen && activeShowcase && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xs"
            onClick={() => setLightboxOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="w-full max-w-4xl overflow-hidden rounded-lg border border-white/15 bg-[#14181F] p-3.5 text-white sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
                <div className="text-xs text-[#E2B974]">
                  {activeShowcase.figureNumber} · {activeShowcase.location}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setZoomed((prev) => !prev)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[#1C222C] px-3 text-xs font-medium text-white hover:border-[#C89B54]"
                  >
                    {zoomed ? (
                      <>
                        <ZoomOut className="h-3.5 w-3.5" />
                        <span>تصغير</span>
                      </>
                    ) : (
                      <>
                        <ZoomIn className="h-3.5 w-3.5" />
                        <span>تكبير</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="إغلاق المعرض"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-[#1C222C] text-white hover:border-[#C89B54]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-md bg-black">
                <ArchivePicture
                  src={resolveArchiveImage(
                    activeShowcase.imageKey,
                    activeShowcase.customImageUrl
                  )}
                  alt={activeShowcase.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 896px"
                  className={`object-contain object-center transition-transform duration-300 ${
                    zoomed ? 'scale-125' : 'scale-100'
                  }`}
                />
              </div>

              <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h3
                    id="lightbox-title"
                    className="font-editorial text-lg font-bold text-white sm:text-2xl"
                  >
                    {activeShowcase.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#D5CEC0]">
                    {activeShowcase.caption}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleNavigate('prev')}
                    aria-label="الصورة السابقة"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-[#1C222C] text-white hover:border-[#C89B54]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('next')}
                    aria-label="الصورة التالية"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-[#1C222C] text-white hover:border-[#C89B54]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
