'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  Search,
} from 'lucide-react';
import type {
  BookCategory,
  BookCoverPalette,
  ScholarBookItem,
} from '@/lib/cms-types';
import { resolveArchiveImage } from '@/lib/image-registry';
import { sanitizeHref, sanitizeImageSrc } from '@/lib/url-safety';
import ArchivePicture from './ArchivePicture';
import { useScholar } from './ScholarProviders';

const BOOK_CATEGORIES: BookCategory[] = [
  'الكل',
  'الأخلاق والسير',
  'الفكر والعقيدة',
  'التفسير والقرآن',
  'التاريخ والتراجم',
  'الفقه والشباب',
];

const BINDING_PALETTES = [
  { bg: 'bg-[#142D46]', border: 'border-[#C89B54]/45', accent: 'text-[#E2B974]' },
  { bg: 'bg-[#13342C]', border: 'border-[#C89B54]/45', accent: 'text-[#E2B974]' },
  { bg: 'bg-[#4C1C24]', border: 'border-[#C89B54]/45', accent: 'text-[#E2B974]' },
  { bg: 'bg-[#4A321F]', border: 'border-[#C89B54]/45', accent: 'text-[#E2B974]' },
  { bg: 'bg-[#222831]', border: 'border-[#C89B54]/45', accent: 'text-[#E2B974]' },
];

const PALETTE_BY_KEY: Record<
  Exclude<BookCoverPalette, 'auto'>,
  (typeof BINDING_PALETTES)[number]
> = {
  lapis: BINDING_PALETTES[0],
  emerald: BINDING_PALETTES[1],
  crimson: BINDING_PALETTES[2],
  amber: BINDING_PALETTES[3],
  obsidian: BINDING_PALETTES[4],
};

function resolveBookCover(book: ScholarBookItem) {
  const custom = sanitizeImageSrc(book.coverImageUrl);
  if (custom) return custom;
  if (book.coverImageKey && book.coverImageKey !== 'none') {
    return resolveArchiveImage(book.coverImageKey);
  }
  return null;
}

function resolveBookPalette(book: ScholarBookItem, index: number) {
  if (
    book.coverPaletteKey &&
    book.coverPaletteKey !== 'auto' &&
    PALETTE_BY_KEY[book.coverPaletteKey]
  ) {
    return PALETTE_BY_KEY[book.coverPaletteKey];
  }
  return BINDING_PALETTES[index % BINDING_PALETTES.length];
}

export default function BooksSection() {
  const { cms } = useScholar();
  const [selectedCategory, setSelectedCategory] = useState<BookCategory>('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedBookIds, setSavedBookIds] = useState<string[]>([]);
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [copiedCitation, setCopiedCitation] = useState(false);

  const books = cms.books;

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      const matchesCat =
        selectedCategory === 'الكل' || book.category === selectedCategory;
      const q = searchQuery.trim();
      const matchesSearch =
        !q ||
        book.title.includes(q) ||
        book.synopsis.includes(q) ||
        book.category.includes(q);
      return matchesCat && matchesSearch;
    });
  }, [books, selectedCategory, searchQuery]);

  const selectedBook =
    books.find((b) => b.id === selectedBookId) ?? filteredBooks[0] ?? books[0];
  const selectedCover = selectedBook ? resolveBookCover(selectedBook) : null;

  const toggleSaveBook = (id: string) => {
    setSavedBookIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopyCitation = (book: ScholarBookItem) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(
        `${book.title} — تأليف سماحة العلامة الشيخ عبدالعظيم المهتدي البحراني (${book.category})`
      );
      setCopiedCitation(true);
      window.setTimeout(() => setCopiedCitation(false), 2000);
    }
  };

  return (
    <section
      id="books"
      className="border-b border-[#D6CBB4] bg-[#ECE3D1] py-11 text-[#1C1917] sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#D6CBB4] pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold text-[#8C6239]">
              القسم الخامس · مفهرسة عبر المكتبات الرقمية ومحرك البحث قوقل
            </p>
            <h2 className="mt-1.5 font-editorial text-2xl font-bold text-[#1C1917] sm:text-4xl">
              ٠٥. خزانة المؤلفات والكتب المطبوعة
            </h2>
          </div>

          <a
            href="https://www.google.com/search?q=%D9%85%D8%A4%D9%84%D9%81%D8%A7%D8%AA+%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D8%A7%D9%86%D9%8A"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-md bg-[#1B3B5A] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#142D46] whitespace-nowrap shrink-0 md:self-auto"
          >
            <span>استعراض الفهرس الكامل في قوقل</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#D6CBB4] bg-[#F6F0E4] p-1">
            {BOOK_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1B3B5A] text-white'
                      : 'text-[#44403C] hover:bg-white/80 hover:text-[#1C1917]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم الكتاب أو الموضوع..."
              aria-label="البحث في المؤلفات"
              className="w-full rounded-md border border-[#D6CBB4] bg-[#FAF6EE] py-2.5 pr-9 pl-3 text-sm text-[#1C1917] placeholder:text-[#57534E]/70 focus:border-[#1B3B5A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Interactive Split: 3D Hardcover Shelf + Live Monograph Inspector */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Hardcover Shelf Grid */}
          <div className="lg:col-span-7">
            {filteredBooks.length === 0 ? (
              <div className="rounded-lg border border-[#D6CBB4] bg-[#F7F2E7] p-10 text-center">
                <p className="font-editorial text-xl text-[#1C1917]">
                  لم يُعثر على مؤلفات مطابقة للبحث
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('الكل');
                    setSearchQuery('');
                  }}
                  className="mt-4 cursor-pointer rounded-md border border-[#1B3B5A] px-4 py-2 text-xs font-medium text-[#1B3B5A]"
                >
                  عرض جميع المؤلفات
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                {filteredBooks.map((book, index) => {
                  const palette = resolveBookPalette(book, index);
                  const coverSrc = resolveBookCover(book);
                  const isActive = selectedBook ? selectedBook.id === book.id : false;
                  return (
                    <div key={book.id} className="perspective-book">
                      <button
                        type="button"
                        onClick={() => setSelectedBookId(book.id)}
                        className={`book-3d group relative flex aspect-[3/4] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-md border-2 p-3 text-right text-[#F8F4EC] shadow-md sm:p-4 ${palette.bg} ${
                          isActive
                            ? 'ring-2 ring-[#C89B54] ring-offset-2 ring-offset-[#ECE3D1] border-[#E2B974]'
                            : palette.border
                        }`}
                      >
                        {coverSrc && (
                          <>
                            <ArchivePicture
                              src={coverSrc}
                              alt={book.title}
                              fill
                              sizes="(max-width: 640px) 50vw, 25vw"
                              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-t from-[#0A1622]/95 via-[#0A1622]/35 to-[#0A1622]/55"
                            />
                          </>
                        )}

                        <div className="relative z-10 flex items-center justify-between border-b border-[#C89B54]/30 pb-1.5 text-[10px] tabular-nums sm:pb-2">
                          <span className={palette.accent}>
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="truncate text-[#D5CEC0]">{book.category}</span>
                        </div>

                        <div className="relative z-10 my-auto py-1.5 sm:py-2">
                          <h3 className="font-editorial text-sm font-bold leading-snug text-white drop-shadow-xs sm:text-lg">
                            {book.title}
                          </h3>
                        </div>

                        <div className="relative z-10 border-t border-[#C89B54]/30 pt-1.5 text-[10px] text-[#D5CEC0] sm:pt-2">
                          الشيخ عبدالعظيم المهتدي
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live Monograph Inspector Panel */}
          <aside className="lg:col-span-5">
            {selectedBook && (
            <div className="rounded-lg border border-[#C89B54]/35 bg-[#0F2336] p-4 text-[#F8F4EC] shadow-lg sm:p-6 lg:sticky lg:top-20">
              <div className="flex items-center justify-between gap-2 border-b border-[#C89B54]/20 pb-3">
                <span className="text-xs font-semibold text-[#E2B974]">
                  البطاقة الببليوغرافية للكتاب المختار
                </span>
                <button
                  type="button"
                  onClick={() => toggleSaveBook(selectedBook.id)}
                  aria-label="حفظ الكتاب للقراءة"
                  className={`inline-flex cursor-pointer items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    savedBookIds.includes(selectedBook.id)
                      ? 'bg-[#C89B54] text-[#0A1622]'
                      : 'border border-[#C89B54]/30 text-[#D5CEC0] hover:border-[#C89B54]'
                  }`}
                >
                  <Bookmark
                    className="h-3 w-3"
                    fill={
                      savedBookIds.includes(selectedBook.id)
                        ? 'currentColor'
                        : 'none'
                    }
                  />
                  <span>
                    {savedBookIds.includes(selectedBook.id)
                      ? 'محفوظ للقراءة'
                      : 'حفظ'}
                  </span>
                </button>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedBook.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="mt-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    {selectedCover && (
                      <div className="relative aspect-[3/4] w-28 shrink-0 overflow-hidden rounded-md border border-[#C89B54]/45 bg-[#0A1622] shadow-md sm:w-32">
                        <ArchivePicture
                          src={selectedCover}
                          alt={selectedBook.title}
                          fill
                          sizes="128px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-[#E2B974]">
                        {selectedBook.category} · {selectedBook.volumesOrPages}
                      </div>
                      <h3 className="mt-1.5 font-editorial text-xl font-bold leading-snug text-white sm:text-3xl">
                        {selectedBook.title}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-[1.85] text-[#D5CEC0]">
                    {selectedBook.synopsis}
                  </p>

                  <div className="mt-5 rounded-md border border-[#C89B54]/20 bg-[#0A1622] p-4">
                    <h4 className="text-xs font-semibold text-[#E2B974]">
                      أبرز محاور الكتاب
                    </h4>
                    <ul className="mt-2.5 space-y-2">
                      {selectedBook.topics.map((topic, idx) => (
                        <li
                          key={topic}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-[#F8F4EC]"
                        >
                          <span className="font-editorial text-sm font-bold text-[#E2B974] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#C89B54]/20 pt-4">
                    <button
                      type="button"
                      onClick={() => handleCopyCitation(selectedBook)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#C89B54]/30 bg-[#0A1622] px-3 py-2 text-xs font-medium text-[#F8F4EC] hover:border-[#C89B54]"
                    >
                      {copiedCitation ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#E2B974]" />
                          <span>نسخ التوثيق</span>
                        </>
                      )}
                    </button>

                    <a
                      href={sanitizeHref(selectedBook.searchUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-md bg-[#C89B54] px-4 py-2 text-xs font-semibold text-[#0A1622] transition-colors hover:bg-[#D9B06D]"
                    >
                      <span>البحث والتحميل في قوقل</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
