'use client';

import { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Search, X } from 'lucide-react';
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
  const [activeBook, setActiveBook] = useState<ScholarBook | null>(null);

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

  return (
    <section id="books" className="border-b border-[#E4DEC9] bg-[#FBF9F5] py-16 lg:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4DEC9] pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#8C6239]">
              القسم الخامس · مفهرسة عبر المكتبات الرقمية ومحرك البحث قوقل
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#1C1917] sm:text-4xl">
              ٠٥. المؤلفات والكتب المطبوعة
            </h2>
          </div>

          <a
            href="https://www.google.com/search?q=%D9%85%D8%A4%D9%84%D9%81%D8%A7%D8%AA+%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%B9%D8%B8%D9%8A%D9%85+%D8%A7%D9%84%D9%85%D9%87%D8%AA%D8%AF%D9%8A+%D8%A7%D9%84%D8%A8%D8%AD%D8%B1%D8%A7%D9%86%D9%8A"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-md border border-[#D6CEBE] bg-white px-4 py-2 text-xs font-medium text-[#1B3B5A] transition-colors hover:bg-[#F3EFE6] whitespace-nowrap shrink-0 md:self-auto"
          >
            <span>استعراض الفهرس الكامل في قوقل</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E4DEC9] bg-white p-1">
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
                      : 'text-[#57534E] hover:bg-[#F3EFE6] hover:text-[#1C1917]'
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
              className="w-full rounded-md border border-[#E4DEC9] bg-white py-2.5 pr-9 pl-3 text-sm text-[#1C1917] placeholder:text-[#57534E]/70 focus:border-[#1B3B5A] focus:outline-none"
            />
          </div>
        </div>

        {/* Books Catalog Grid */}
        {filteredBooks.length === 0 ? (
          <div className="mt-8 rounded-lg border border-[#E4DEC9] bg-white p-10 text-center">
            <p className="font-editorial text-xl text-[#1C1917]">
              لم يُعثر على مؤلفات مطابقة للبحث
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('الكل');
                setSearchQuery('');
              }}
              className="mt-4 cursor-pointer rounded-md border border-[#D6CEBE] px-4 py-2 text-xs font-medium text-[#1B3B5A] hover:bg-[#F3EFE6]"
            >
              عرض جميع المؤلفات
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredBooks.map((book, index) => (
              <article
                key={book.id}
                className="flex flex-col justify-between rounded-lg border border-[#E4DEC9] bg-white p-5 transition-colors hover:border-[#D6CEBE]"
              >
                <div>
                  {/* Bespoke Editorial Book Cover Plate */}
                  <button
                    type="button"
                    onClick={() => setActiveBook(book)}
                    className="group relative flex aspect-[3/4] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-md border border-[#D6CEBE] bg-[#F3EFE6] p-5 text-right transition-colors hover:bg-[#EDE6D8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B5A]"
                  >
                    <div className="flex items-center justify-between border-b border-[#D6CEBE] pb-2.5 text-[11px] text-[#8C6239] tabular-nums">
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      <span>{book.category}</span>
                    </div>

                    <div className="my-auto py-3">
                      <h3 className="font-editorial text-xl font-bold leading-snug text-[#1C1917] transition-colors group-hover:text-[#1B3B5A]">
                        {book.title}
                      </h3>
                    </div>

                    <div className="border-t border-[#D6CEBE] pt-2.5 text-[11px] text-[#57534E]">
                      الشيخ عبدالعظيم المهتدي البحراني
                    </div>
                  </button>

                  <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs text-[#57534E]">
                    <span>{book.volumesOrPages}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#8C6239]">{book.yearOrEdition}</span>
                  </div>

                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#57534E]">
                    {book.synopsis}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#E4DEC9] pt-3.5">
                  <button
                    type="button"
                    onClick={() => setActiveBook(book)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#1B3B5A] hover:underline"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>بطاقة الكتاب</span>
                  </button>

                  <a
                    href={book.searchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E] hover:text-[#1C1917]"
                  >
                    <span>قوقل</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Book Detail Modal */}
      {activeBook && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setActiveBook(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg border border-[#E4DEC9] bg-[#FBF9F5] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E4DEC9] pb-4">
              <div>
                <p className="text-xs font-medium text-[#8C6239]">
                  {activeBook.category} · {activeBook.volumesOrPages}
                </p>
                <h3
                  id="book-modal-title"
                  className="mt-1 font-editorial text-2xl font-bold text-[#1C1917]"
                >
                  {activeBook.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveBook(null)}
                aria-label="إغلاق النافذة"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E4DEC9] bg-white text-[#1C1917] hover:bg-[#F3EFE6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <h4 className="text-xs font-semibold text-[#1C1917]">
                  نبذة عن الكتاب
                </h4>
                <p className="mt-2 text-sm leading-[1.85] text-[#292524]">
                  {activeBook.synopsis}
                </p>
              </div>

              <div className="rounded-md border border-[#E4DEC9] bg-white p-4">
                <h4 className="text-xs font-semibold text-[#8C6239]">
                  أبرز الموضوعات والمحاور
                </h4>
                <ul className="mt-3 space-y-2">
                  {activeBook.topics.map((topic, idx) => (
                    <li
                      key={topic}
                      className="flex items-start gap-2.5 text-sm text-[#292524]"
                    >
                      <span className="font-editorial font-bold text-[#8C6239] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DEC9] pt-4">
                <span className="text-xs text-[#57534E]">
                  الإصدار: {activeBook.yearOrEdition}
                </span>
                <a
                  href={activeBook.searchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-[#1B3B5A] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#142D46]"
                >
                  <span>البحث والتحميل عبر قوقل</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
