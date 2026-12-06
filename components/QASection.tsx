'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  MessageSquarePlus,
  Search,
  Send,
  ThumbsUp,
} from 'lucide-react';
import { QA_ITEMS, type QACategory } from '@/lib/scholar-data';

const QA_CATEGORIES: QACategory[] = [
  'الكل',
  'الشباب والأسرة',
  'الأخلاق والآداب',
  'العقيدة والفكر',
  'المنبر والشعائر',
];

interface UserQuestion {
  id: string;
  senderName: string;
  category: Exclude<QACategory, 'الكل'>;
  question: string;
  submittedAt: string;
}

const STORAGE_KEY = 'muhtadi_submitted_questions_v1';
const STORAGE_EVENT = 'muhtadi-qa-updated';

function subscribeQuestions(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function getQuestionsSnapshot(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? '[]';
  } catch {
    return '[]';
  }
}

function getQuestionsServerSnapshot(): string {
  return '[]';
}

export default function QASection() {
  const [selectedCategory, setSelectedCategory] = useState<QACategory>('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    'qa-01': true,
  });
  const [helpfulIds, setHelpfulIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Ask form state
  const [senderName, setSenderName] = useState('');
  const [formCategory, setFormCategory] =
    useState<Exclude<QACategory, 'الكل'>>('الشباب والأسرة');
  const [questionText, setQuestionText] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const rawQuestions = useSyncExternalStore(
    subscribeQuestions,
    getQuestionsSnapshot,
    getQuestionsServerSnapshot
  );

  const userQuestions = useMemo<UserQuestion[]>(() => {
    try {
      const parsed = JSON.parse(rawQuestions);
      return Array.isArray(parsed) ? (parsed as UserQuestion[]) : [];
    } catch {
      return [];
    }
  }, [rawQuestions]);

  const filteredQA = useMemo(() => {
    const q = searchQuery.trim();
    return QA_ITEMS.filter((item) => {
      const catMatch =
        selectedCategory === 'الكل' || item.category === selectedCategory;
      const textMatch =
        !q || item.question.includes(q) || item.answer.includes(q);
      return catMatch && textMatch;
    });
  }, [selectedCategory, searchQuery]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyAnswer = (id: string, q: string, a: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`السؤال: ${q}\n\nالجواب: ${a}`);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = questionText.trim();
    if (cleaned.length < 10) {
      setFormError('يرجى كتابة سؤال واضح لا يقل عن ١٠ أحرف.');
      return;
    }

    const newItem: UserQuestion = {
      id: `uq-${Date.now()}`,
      senderName: senderName.trim() || 'سائل كريم',
      category: formCategory,
      question: cleaned,
      submittedAt: new Date().toLocaleDateString('ar-BH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    };

    const updated = [newItem, ...userQuestions];
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event(STORAGE_EVENT));
    } catch {
      // Ignore storage errors
    }

    setQuestionText('');
    setSenderName('');
    setFormError('');
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 5000);
  };

  return (
    <section
      id="qa"
      className="border-b border-[#E4DEC9] bg-[#F3EFE6]/55 py-16 dark:border-[#28374B] dark:bg-[#0B1018] lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4DEC9] pb-6 dark:border-[#28374B] md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#8C6239] dark:text-[#D2A36A]">
              القسم السابع · مستلهم من سلسلة «١٠٠ سؤال وجواب» والحوارات الفكرية
            </p>
            <h2 className="mt-1.5 font-editorial text-3xl font-bold text-[#1C1917] dark:text-[#F5F2EB] sm:text-4xl">
              ٠٧. السؤال والجواب والاستفتاءات التربوية
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#57534E] dark:text-[#B4BCC8]">
            إجابات مؤصلة عن أبرز القضايا الفكرية والأخلاقية والأسرية، مع إمكانية
            البحث وتوجيه سؤال جديد.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Curated Q&A Archive */}
          <div className="lg:col-span-7">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E4DEC9] bg-white p-1.5 dark:border-[#28374B] dark:bg-[#16202E]">
                {QA_CATEGORIES.map((category) => {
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

              <div className="relative">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E] dark:text-[#B4BCC8]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث داخل الأسئلة والأجوبة..."
                  aria-label="البحث في الأسئلة والأجوبة"
                  className="w-full rounded-md border border-[#E4DEC9] bg-white py-2.5 pr-9 pl-3 text-sm text-[#1C1917] placeholder:text-[#57534E]/70 focus:border-[#1B3B5A] focus:outline-none dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#F5F2EB] dark:placeholder:text-[#B4BCC8]/70"
                />
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {filteredQA.map((item, idx) => {
                const isOpen = !!openIds[item.id];
                const isHelpful = !!helpfulIds[item.id];
                const isCopied = copiedId === item.id;
                return (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-lg border border-[#E4DEC9] bg-white dark:border-[#28374B] dark:bg-[#16202E]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-right transition-colors hover:bg-[#FBF9F5] dark:hover:bg-[#1A2636]"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#8C6239] tabular-nums dark:text-[#D2A36A]">
                          <span>سؤال {String(idx + 1).padStart(2, '0')}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                        </div>
                        <h3 className="mt-1.5 font-editorial text-xl font-bold leading-snug text-[#1C1917] dark:text-[#F5F2EB]">
                          {item.question}
                        </h3>
                      </div>
                      <span className="mt-1 shrink-0 text-[#57534E] dark:text-[#B4BCC8]">
                        {isOpen ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="border-t border-[#E4DEC9] bg-[#FBF9F5]/60 px-5 py-4 dark:border-[#28374B] dark:bg-[#0F1620]/60">
                        <p className="text-sm leading-[1.9] text-[#292524] dark:text-[#D5DCE4]">
                          {item.answer}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DEC9] pt-3 dark:border-[#28374B]">
                          <p className="text-xs font-medium text-[#8C6239] dark:text-[#D2A36A]">
                            المرجع: {item.reference}
                          </p>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setHelpfulIds((prev) => ({
                                  ...prev,
                                  [item.id]: !prev[item.id],
                                }))
                              }
                              className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                isHelpful
                                  ? 'border-[#1B3B5A] bg-[#1B3B5A] text-white dark:border-[#4D88BD] dark:bg-[#4D88BD]'
                                  : 'border-[#E4DEC9] bg-white text-[#57534E] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#B4BCC8]'
                              }`}
                            >
                              <ThumbsUp className="h-3 w-3" />
                              <span>{isHelpful ? 'أفادني (١)' : 'أفادني'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleCopyAnswer(item.id, item.question, item.answer)
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#E4DEC9] bg-white px-2.5 py-1 text-[11px] font-medium text-[#57534E] hover:bg-[#F3EFE6] dark:border-[#28374B] dark:bg-[#16202E] dark:text-[#B4BCC8]"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-600" />
                                  <span>تم النسخ</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>نسخ</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ask a Question Form */}
          <div id="qa-form" className="lg:col-span-5">
            <div className="rounded-lg border border-[#E4DEC9] bg-white p-6 dark:border-[#28374B] dark:bg-[#16202E]">
              <div className="flex items-center gap-2 border-b border-[#E4DEC9] pb-4 dark:border-[#28374B]">
                <MessageSquarePlus className="h-5 w-5 text-[#1B3B5A] dark:text-[#4D88BD]" />
                <h3 className="font-editorial text-2xl font-bold text-[#1C1917] dark:text-[#F5F2EB]">
                  أرسل سؤالاً علمياً أو تربوياً
                </h3>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="qa-sender"
                    className="block text-xs font-medium text-[#1C1917] dark:text-[#F5F2EB]"
                  >
                    الاسم (اختياري)
                  </label>
                  <input
                    id="qa-sender"
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="مثال: أبو محمد — المحرق"
                    className="mt-1.5 w-full rounded-md border border-[#E4DEC9] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#57534E]/60 focus:border-[#1B3B5A] focus:bg-white focus:outline-none dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#F5F2EB] dark:placeholder:text-[#B4BCC8]/60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="qa-category"
                    className="block text-xs font-medium text-[#1C1917] dark:text-[#F5F2EB]"
                  >
                    مجال السؤال
                  </label>
                  <select
                    id="qa-category"
                    value={formCategory}
                    onChange={(e) =>
                      setFormCategory(
                        e.target.value as Exclude<QACategory, 'الكل'>
                      )
                    }
                    className="mt-1.5 w-full rounded-md border border-[#E4DEC9] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#1B3B5A] focus:bg-white focus:outline-none dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#F5F2EB]"
                  >
                    <option value="الشباب والأسرة">الشباب والأسرة</option>
                    <option value="الأخلاق والآداب">الأخلاق والآداب</option>
                    <option value="العقيدة والفكر">العقيدة والفكر</option>
                    <option value="المنبر والشعائر">المنبر والشعائر</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="qa-text"
                    className="block text-xs font-medium text-[#1C1917] dark:text-[#F5F2EB]"
                  >
                    نص السؤال
                  </label>
                  <textarea
                    id="qa-text"
                    rows={4}
                    value={questionText}
                    onChange={(e) => {
                      setQuestionText(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="اكتب سؤالك بوضوح وإيجاز..."
                    className="mt-1.5 w-full rounded-md border border-[#E4DEC9] bg-[#FBF9F5] px-3.5 py-2.5 text-sm leading-relaxed text-[#1C1917] placeholder:text-[#57534E]/60 focus:border-[#1B3B5A] focus:bg-white focus:outline-none dark:border-[#28374B] dark:bg-[#0F1620] dark:text-[#F5F2EB] dark:placeholder:text-[#B4BCC8]/60"
                  />
                  {formError && (
                    <p className="mt-1.5 text-xs font-medium text-[#9A3412] dark:text-amber-400">
                      {formError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#1B3B5A] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#142D46] dark:bg-[#4D88BD] dark:hover:bg-[#3A72A5]"
                >
                  <Send className="h-4 w-4" />
                  <span>إرسال السؤال للأرشيف</span>
                </button>

                {submittedNotice && (
                  <div className="flex items-center gap-2 rounded-md border border-[#14532D]/20 bg-[#14532D]/5 px-3.5 py-2.5 text-xs font-medium text-[#14532D] dark:border-emerald-400/20 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>تم استلام سؤالك وتسجيله بنجاح في قائمة المراجعة.</span>
                  </div>
                )}
              </form>

              {userQuestions.length > 0 && (
                <div className="mt-6 border-t border-[#E4DEC9] pt-5 dark:border-[#28374B]">
                  <h4 className="text-xs font-semibold text-[#1C1917] dark:text-[#F5F2EB]">
                    الأسئلة المرسلة حديثاً (قيد المراجعة)
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {userQuestions.slice(0, 4).map((uq) => (
                      <li
                        key={uq.id}
                        className="rounded-md border border-[#E4DEC9] bg-[#FBF9F5] p-3 text-xs dark:border-[#28374B] dark:bg-[#0F1620]"
                      >
                        <div className="flex items-center justify-between text-[#8C6239] dark:text-[#D2A36A]">
                          <span>{uq.senderName}</span>
                          <span>{uq.category}</span>
                        </div>
                        <p className="mt-1.5 leading-relaxed text-[#1C1917] dark:text-[#F5F2EB]">
                          {uq.question}
                        </p>
                        <span className="mt-1 block text-[11px] text-[#57534E] dark:text-[#B4BCC8]">
                          أُرسل في {uq.submittedAt}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
