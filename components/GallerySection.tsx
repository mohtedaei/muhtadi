'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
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
import {
  GALLERY_ITEMS,
  type GalleryCategory,
  type GalleryItem,
} from '@/lib/scholar-data';

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'الكل',
  'بورتريه',
  'العمارة والمساجد',
  'المكتبة والمخطوطات',
];

export default function GallerySection() {
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>('الكل');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const filteredItems = useMemo(() => {
    return GALLERY_ITEMS.filter(
      (item) => selectedCategory === 'الكل' || item.category === selectedCategory
    );
  }, [selectedCategory]);

  const handleNavigate = useCallback(
    (dir: 'prev' | 'next') => {
      if (!lightboxItem) return;
      const idx = filteredItems.findIndex((i) => i.id === lightboxItem.id);
      if (idx === -1) return;
      const nextIdx =
        dir === 'next'
          ? (idx + 1) % filteredItems.length
          : (idx - 1 + filteredItems.length) % filteredItems.length;
      setZoomed(false);
      setLightboxItem(filteredItems[nextIdx]);
    },
    [lightboxItem, filteredItems]
  );

  // Keyboard navigation in Lightbox
  useEffect(() => {
    if (!lightboxItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
      if (e.key === 'ArrowLeft') handleNavigate('next');
      if (e.key === 'ArrowRight') handleNavigate('prev');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxItem, handleNavigate]);

  return (
    <section
      id="gallery"
      className="border-b border-[#E4DEC9] bg-white py-16 dark:border-[#28374B] dark:bg-[#131C28] lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4DEC9] pb-6 dark:border-[#28374B] md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#8C6239] dark:text-[#D2A36A]">
              القسم السادس · التوثيق البصري والصور الأرشيفية
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#1C1917] dark:text-[#F5F2EB] sm:text-4xl">
              ٠٦. معرض الصور والمعالم العلمية
            </h2>
          </div>

          <a
            href="https://www.google.com/search?tbm=isch&q=%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D8%A7%D9%86%D9%8A"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#1B3B5A] transition-colors hover:bg-[#F3EFE6] whitespace-nowrap shrink-0 dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#D2A36A] dark:hover:bg-[#1A2636] md:self-auto"
          >
            <span>بحث الصور في قوقل</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-1.5 dark:border-[#28374B] dark:bg-[#16202E]">
          {GALLERY_CATEGORIES.map((category) => {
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

        {/* Museum Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <figure
              key={item.id}
              className="flex flex-col overflow-hidden rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-3 transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#28374B] dark:bg-[#16202E]"
            >
              <button
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setLightboxItem(item);
                }}
                className="group relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-md bg-[#EBE6DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5A] dark:bg-[#0F1620]"
              >
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className={`object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                    item.id === 'gal-01' ? 'object-top' : 'object-center'
                  }`}
                />
                <div className="absolute left-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-md bg-white/90 text-[#1C1917] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4" />
                </div>
              </button>

              <figcaption className="mt-3 px-1 pb-1">
                <div className="flex items-center justify-between gap-2 text-xs text-[#8C6239] dark:text-[#D2A36A]">
                  <span className="font-semibold">{item.figureNumber}</span>
                  <span className="text-[#57534E] dark:text-[#B4BCC8]">
                    {item.location}
                  </span>
                </div>
                <h3 className="mt-1.5 font-editorial text-xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#57534E] dark:text-[#B4BCC8]">
                  {item.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Lightbox Modal with Zoom & Keyboard Controls */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
            onClick={() => setLightboxItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="w-full max-w-3xl overflow-hidden rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-4 dark:border-[#28374B] dark:bg-[#16202E] sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#E4DEC9] pb-3 dark:border-[#28374B]">
                <div className="text-xs text-[#8C6239] dark:text-[#D2A36A]">
                  {lightboxItem.figureNumber} · {lightboxItem.location}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setZoomed((prev) => !prev)}
                    aria-label={zoomed ? 'تصغير اللوحة' : 'تكبير اللوحة'}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[#E4DEC9] bg-white px-3 text-xs font-medium text-[#1C1917] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#F5F2EB]"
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
                    onClick={() => setLightboxItem(null)}
                    aria-label="إغلاق المعرض"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] bg-white text-[#1C1917] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#F5F2EB]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-md bg-[#EBE6DF] dark:bg-[#0F1620]">
                <Image
                  src={lightboxItem.image}
                  alt={lightboxItem.title}
                  fill
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 768px"
                  className={`object-contain transition-transform duration-300 ${
                    zoomed ? 'scale-125' : 'scale-100'
                  } ${lightboxItem.id === 'gal-01' ? 'object-top' : 'object-center'}`}
                />
              </div>

              <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h3
                    id="lightbox-title"
                    className="font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB]"
                  >
                    {lightboxItem.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#57534E] dark:text-[#B4BCC8]">
                    {lightboxItem.caption}
                  </p>
                </div>

                {filteredItems.length > 1 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleNavigate('prev')}
                      aria-label="الصورة السابقة"
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] bg-white text-[#1C1917] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#F5F2EB]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate('next')}
                      aria-label="الصورة التالية"
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] bg-white text-[#1C1917] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#F5F2EB]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
