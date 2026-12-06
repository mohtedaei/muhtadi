'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  LayoutGrid,
  List,
  Search,
  X,
} from 'lucide-react';
import {
  SCHOLAR_BOOKS,
  type BookCategory,
  type ScholarBook,
} from '@/lib/scholar-data';

const BOOK_CATEGORIES: BookCategory[] = [
  'الكل',
  'الأخلاق والسير',
  'الفكر والعقيدة',
  'التفسير والقرآن',
  'التاريخ والتراجم',
  'الفقه والشباب',
];

export default function BooksSection() {
  const [selectedCategory, setSelectedCategory] = useState<BookCategory>('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [savedBookIds, setSavedBookIds] = useState<string[]>([]);
  const [activeBook, setActiveBook] = useState<ScholarBook | null>(null);
  const [copiedCitation, setCopiedCitation] = useState(false);

  const filteredBooks = useMemo(() => {
    return SCHOLAR_BOOKS.filter((book) => {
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
  }, [selectedCategory, searchQuery]);

  const toggleSaveBook = (id: string) => {
    setSavedBookIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopyCitation = (book: ScholarBook) => {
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
      className="border-b border-[#E4DEC9] bg-[#FBF9F5] py-16 dark:border-[#28374B] dark:bg-[#0F1620] lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4DEC9] pb-6 dark:border-[#28374B] md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#8C6239] dark:text-[#D2A36A]">
              القسم الخامس · مفهرسة عبر المكتبات الرقمية ومحرك البحث قوقل
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#1C1917] dark:text-[#F5F2EB] sm:text-4xl">
              ٠٥. المؤلفات والكتب المطبوعة
            </h2>
          </div>

          <a
            href="https://www.google.com/search?q=%D9%85%D8%A4%D9%84%D9%81%D8%A7%D8%AA+%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D8%A7%D9%86%D9%8A"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-md border border-[#D6CEBE] bg-white px-4 py-2 text-xs font-medium text-[#1B3B5A] transition-colors hover:bg-[#F3EFE6] whitespace-nowrap shrink-0 dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#D2A36A] dark:hover:bg-[#1A2636] md:self-auto"
          >
            <span>استعراض الفهرس الكامل في قوقل</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Filter, View Switch & Search Toolbar */}
        <div className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E4DEC9] bg-white p-1 dark:border-[#28374B] dark:bg-[#16202E]">
              {BOOK_CATEGORIES.map((category) => {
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

            <div className="flex items-center gap-1 rounded-lg border border-[#E4DEC9] bg-white p-1 dark:border-[#28374B] dark:bg-[#16202E]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="عرض الشبكة"
                className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#1B3B5A] text-white dark:bg-[#4D88BD]'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#B4BCC8]'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="عرض الفهرس"
                className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#1B3B5A] text-white dark:bg-[#4D88BD]'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#B4BCC8]'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E] dark:text-[#B4BCC8]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم الكتاب أو الموضوع..."
              aria-label="البحث في المؤلفات"
              className="w-full rounded-md border border-[#E4DEC9] bg-white py-2.5 pr-9 pl-3 text-sm text-[#1C1917] placeholder:text-[#57534E]/70 focus:border-[#1B3B5A] focus:outline-none dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#F5F2EB] dark:placeholder:text-[#B4BCC8]/70"
            />
          </div>
        </div>

        {/* Books Catalog */}
        {filteredBooks.length === 0 ? (
          <div className="mt-8 rounded-lg border border-[#E4DEC9] bg-white p-10 text-center dark:border-[#28374B] dark:bg-[#16202E]">
            <p className="font-editorial text-xl text-[#1C1917] dark:text-[#F5F2EB]">
              لم يُعثر على مؤلفات مطابقة للبحث
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('الكل');
                setSearchQuery('');
              }}
              className="mt-4 cursor-pointer rounded-md border border-[#D6CEBE] px-4 py-2 text-xs font-medium text-[#1B3B5A] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:text-[#D2A36A]"
            >
              عرض جميع المؤلفات
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredBooks.map((book, index) => {
              const isSaved = savedBookIds.includes(book.id);
              return (
                <article
                  key={book.id}
                  className="flex flex-col justify-between rounded-lg border border-[#E4DEC9] bg-white p-5 transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#D6CEBE] dark:border-[#28374B] dark:bg-[#16202E]"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setActiveBook(book)}
                      className="group relative flex aspect-[3/4] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-md border border-[#D6CEBE] bg-[#F3EFE6] p-5 text-right transition-colors hover:bg-[#EDE6D8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5A] dark:border-[#28374B] dark:bg-[#0F1620] dark:hover:bg-[#1A2636]"
                    >
                      <div className="flex items-center justify-between border-b border-[#D6CEBE] pb-2.5 text-[11px] text-[#8C6239] tabular-nums dark:border-[#28374B] dark:text-[#D2A36A]">
                        <span>{String(index + 1).padStart(2, '0')}</span>
                        <span>{book.category}</span>
                      </div>

                      <div className="my-auto py-3">
                        <h3 className="font-editorial text-xl font-bold leading-snug text-[#1C1917] transition-colors group-hover:text-[#1B3B5A] dark:text-[#F5F2EB] dark:group-hover:text-[#D2A36A]">
                          {book.title}
                        </h3>
                      </div>

                      <div className="border-t border-[#D6CEBE] pt-2.5 text-[11px] text-[#57534E] dark:border-[#28374B] dark:text-[#B4BCC8]">
                        الشيخ عبدالعظيم المهتدي البحراني
                      </div>
                    </button>

                    <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs text-[#57534E] dark:text-[#B4BCC8]">
                      <span>{book.volumesOrPages}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#8C6239] dark:text-[#D2A36A]">
                        {book.yearOrEdition}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#57534E] dark:text-[#B4BCC8]">
                      {book.synopsis}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E4DEC9] pt-3.5 dark:border-[#28374B]">
                    <button
                      type="button"
                      onClick={() => setActiveBook(book)}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#1B3B5A] hover:underline dark:text-[#D2A36A]"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>بطاقة الكتاب</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSaveBook(book.id)}
                        aria-label={isSaved ? 'إزالة من قائمة القراءة' : 'حفظ للقراءة'}
                        className={`cursor-pointer transition-colors ${
                          isSaved
                            ? 'text-[#8C6239] dark:text-[#D2A36A]'
                            : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#B4BCC8]'
                        }`}
                      >
                        <Bookmark
                          className="h-3.5 w-3.5"
                          fill={isSaved ? 'currentColor' : 'none'}
                        />
                      </button>

                      <a
                        href={book.searchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E] hover:text-[#1C1917] dark:text-[#B4BCC8] dark:hover:text-white"
                      >
                        <span>قوقل</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 divide-y divide-[#E4DEC9] rounded-lg border border-[#E4DEC9] bg-white dark:divide-[#28374B] dark:border-[#28374B] dark:bg-[#16202E]">
            {filteredBooks.map((book, index) => (
              <div
                key={book.id}
                className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-[#FBF9F5]/70 dark:hover:bg-[#1A2636] sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#8C6239] tabular-nums dark:text-[#D2A36A]">
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{book.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#57534E] dark:text-[#B4BCC8]">
                      {book.volumesOrPages}
                    </span>
                  </div>
                  <h3 className="mt-1 font-editorial text-xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                    {book.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#57534E] dark:text-[#B4BCC8]">
                    {book.synopsis}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveBook(book)}
                    className="cursor-pointer rounded-md border border-[#E4DEC9] bg-[#FBF9F5] px-3.5 py-2 text-xs font-medium text-[#1B3B5A] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#D2A36A]"
                  >
                    التفاصيل
                  </button>
                  <a
                    href={book.searchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md bg-[#1B3B5A] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#142D46] dark:bg-[#4D88BD]"
                  >
                    <span>قوقل</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Book Detail Modal */}
      <AnimatePresence>
        {activeBook && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            onClick={() => setActiveBook(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-6 dark:border-[#28374B] dark:bg-[#16202E] sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#E4DEC9] pb-4 dark:border-[#28374B]">
                <div>
                  <p className="text-xs font-medium text-[#8C6239] dark:text-[#D2A36A]">
                    {activeBook.category} · {activeBook.volumesOrPages}
                  </p>
                  <h3
                    id="book-modal-title"
                    className="mt-1 font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB]"
                  >
                    {activeBook.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveBook(null)}
                  aria-label="إغلاق النافذة"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] bg-white text-[#1C1917] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#F5F2EB]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-5">
                <div>
                  <h4 className="text-xs font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                    نبذة عن الكتاب
                  </h4>
                  <p className="mt-2 text-sm leading-[1.85] text-[#292524] dark:text-[#D5DCE4]">
                    {activeBook.synopsis}
                  </p>
                </div>

                <div className="rounded-md border border-[#E4DEC9] bg-white p-4 dark:border-[#28374B] dark:bg-[#0F1620]">
                  <h4 className="text-xs font-semibold text-[#8C6239] dark:text-[#D2A36A]">
                    أبرز الموضوعات والمحاور
                  </h4>
                  <ul className="mt-3 space-y-2">
                    {activeBook.topics.map((topic, idx) => (
                      <li
                        key={topic}
                        className="flex items-start gap-2.5 text-sm text-[#292524] dark:text-[#D5DCE4]"
                      >
                        <span className="font-editorial font-bold text-[#8C6239] tabular-nums dark:text-[#D2A36A]">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DEC9] pt-4 dark:border-[#28374B]">
                  <button
                    type="button"
                    onClick={() => handleCopyCitation(activeBook)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E4DEC9] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#F5F2EB]"
                  >
                    {copiedCitation ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>تم نسخ التوثيق</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>نسخ التوثيق الببليوغرافي</span>
                      </>
                    )}
                  </button>

                  <a
                    href={activeBook.searchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-[#1B3B5A] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#142D46] dark:bg-[#4D88BD]"
                  >
                    <span>البحث والتحميل عبر قوقل</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
