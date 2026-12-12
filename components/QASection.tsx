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
import type { QACategory } from '@/lib/cms-types';
import { broadcastCmsUpdate } from '@/lib/cms-client';
import { submitVisitorInquiryToFirestore } from '@/lib/cms-firestore';
import { safeJsonParse, stripControlChars } from '@/lib/url-safety';
import { useScholar } from './ScholarProviders';

const QA_CATEGORIES: QACategory[] = [
  'الكل',
  'الشباب والأسرة',
  'الأخلاق والآداب',
  'العقيدة والفكر',
  'المنبر والشعائر',
];

const ALLOWED_INQUIRY_CATEGORIES = new Set<Exclude<QACategory, 'الكل'>>([
  'الشباب والأسرة',
  'الأخلاق والآداب',
  'العقيدة والفكر',
  'المنبر والشعائر',
]);

interface UserQuestion {
  id: string;
  senderName: string;
  category: Exclude<QACategory, 'الكل'>;
  question: string;
  submittedAt: string;
}

const STORAGE_KEY = 'muhtadi_submitted_questions_v1';
const STORAGE_EVENT = 'muhtadi-qa-updated';
const COOLDOWN_KEY = 'muhtadi_qa_cooldown_v1';
const COOLDOWN_MS = 15_000;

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
  const { cms } = useScholar();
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

  const qaItems = cms.qaItems;

  const rawQuestions = useSyncExternalStore(
    subscribeQuestions,
    getQuestionsSnapshot,
    getQuestionsServerSnapshot
  );

  const userQuestions = useMemo<UserQuestion[]>(() => {
    const parsed = safeJsonParse<unknown>(rawQuestions, []);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is UserQuestion =>
          !!item &&
          typeof item === 'object' &&
          typeof (item as UserQuestion).id === 'string' &&
          typeof (item as UserQuestion).question === 'string'
      )
      .slice(0, 20);
  }, [rawQuestions]);

  const filteredQA = useMemo(() => {
    const q = searchQuery.trim();
    return qaItems.filter((item) => {
      const catMatch =
        selectedCategory === 'الكل' || item.category === selectedCategory;
      const textMatch =
        !q || item.question.includes(q) || item.answer.includes(q);
      return catMatch && textMatch;
    });
  }, [qaItems, selectedCategory, searchQuery]);

  // Smart real-time matcher while typing a new question
  const liveSuggestedMatches = useMemo(() => {
    const words = questionText
      .trim()
      .split(/\s+/)
      .filter((w) => w.length >= 3);
    if (words.length === 0) return [];
    return qaItems
      .filter((item) =>
        words.some((w) => item.question.includes(w) || item.answer.includes(w))
      )
      .slice(0, 2);
  }, [qaItems, questionText]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const lastTs = Number(window.localStorage.getItem(COOLDOWN_KEY) ?? '0');
      if (Number.isFinite(lastTs) && Date.now() - lastTs < COOLDOWN_MS) {
        setFormError('يرجى الانتظار بضع ثوانٍ قبل إرسال سؤال آخر.');
        return;
      }
    } catch {
      // Ignore storage errors
    }

    const cleaned = stripControlChars(questionText).trim();
    if (cleaned.length < 10) {
      setFormError('يرجى كتابة سؤال واضح لا يقل عن ١٠ أحرف.');
      return;
    }
    if (cleaned.length > 2000) {
      setFormError('يجب ألا يتجاوز نص السؤال ٢٠٠٠ حرف.');
      return;
    }

    const cleanSender =
      stripControlChars(senderName).trim().slice(0, 120) || 'سائل كريم';
    const safeCategory: Exclude<QACategory, 'الكل'> =
      ALLOWED_INQUIRY_CATEGORIES.has(formCategory)
        ? formCategory
        : 'الشباب والأسرة';

    const newItem: UserQuestion = {
      id: `uq-${Date.now()}`,
      senderName: cleanSender,
      category: safeCategory,
      question: cleaned,
      submittedAt: new Date().toLocaleDateString('ar-BH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    };

    try {
      await submitVisitorInquiryToFirestore(newItem);
      const updated = [newItem, ...userQuestions].slice(0, 20);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        window.localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
        window.dispatchEvent(new Event(STORAGE_EVENT));
      } catch {
        // Ignore storage errors
      }
      broadcastCmsUpdate();
      setQuestionText('');
      setSenderName('');
      setFormError('');
      setSubmittedNotice(true);
      window.setTimeout(() => setSubmittedNotice(false), 5000);
    } catch {
      setFormError('تعذر إرسال السؤال إلى قاعدة البيانات، يرجى المحاولة مجدداً.');
    }
  };

  return (
    <section
      id="qa"
      className="border-b border-[#D6CBB4] bg-[#EFE8DA] py-11 text-[#1C1917] sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#D6CBB4] pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold text-[#8C6239]">
              القسم السابع · مستلهم من سلسلة «١٠٠ سؤال وجواب» والحوارات الفكرية
            </p>
            <h2 className="mt-1.5 font-editorial text-2xl font-bold text-[#1C1917] sm:text-4xl">
              ٠٧. السؤال والجواب والاستفتاءات التربوية
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#44403C]">
            تصفح الإجابات المؤصلة أو ابدأ بكتابة سؤالك ليقترح الأرشيف أقرب
            المسائل المشابهة فوراً.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-7 sm:mt-10 sm:gap-10 lg:grid-cols-12">
          {/* Curated Q&A Archive */}
          <div className="lg:col-span-7">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#D6CBB4] bg-[#F7F3EA] p-1.5">
                {QA_CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#0F2336] text-white'
                          : 'text-[#44403C] hover:bg-white/80 hover:text-[#1C1917]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث داخل الأسئلة والأجوبة..."
                  aria-label="البحث في الأسئلة والأجوبة"
                  className="w-full rounded-md border border-[#D6CBB4] bg-[#FAF6EE] py-2.5 pr-9 pl-3 text-sm text-[#1C1917] placeholder:text-[#57534E]/70 focus:border-[#0F2336] focus:bg-white focus:outline-none"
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
                    className="overflow-hidden rounded-lg border border-[#D6CBB4] bg-[#FAF6EE]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-start justify-between gap-3 p-4 text-right transition-colors hover:bg-white sm:gap-4 sm:p-5"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs font-medium text-[#8C6239] tabular-nums">
                          <span>سؤال {String(idx + 1).padStart(2, '0')}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                        </div>
                        <h3 className="mt-1.5 font-editorial text-lg font-bold leading-snug text-[#1C1917] sm:text-xl">
                          {item.question}
                        </h3>
                      </div>
                      <span className="mt-1 shrink-0 text-[#57534E]">
                        {isOpen ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="border-t border-[#D6CBB4] bg-white px-4 py-3.5 sm:px-5 sm:py-4">
                        <p className="text-sm leading-[1.9] text-[#292524]">
                          {item.answer}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DEC9] pt-3">
                          <p className="text-xs font-medium text-[#8C6239]">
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
                                  ? 'border-[#0F2336] bg-[#0F2336] text-white'
                                  : 'border-[#D6CBB4] bg-[#FAF6EE] text-[#44403C] hover:bg-[#EFE8DA]'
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
                              className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#D6CBB4] bg-[#FAF6EE] px-2.5 py-1 text-[11px] font-medium text-[#44403C] hover:bg-[#EFE8DA]"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-700" />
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

          {/* Deep Lapis Interactive Ask Form + Smart Matcher */}
          <div id="qa-form" className="lg:col-span-5">
            <div className="rounded-lg border border-[#C89B54]/35 bg-[#0F2336] p-4 text-[#F8F4EC] shadow-lg sm:p-6">
              <div className="flex items-center gap-2 border-b border-[#C89B54]/20 pb-4">
                <MessageSquarePlus className="h-5 w-5 text-[#E2B974]" />
                <h3 className="font-editorial text-xl font-bold text-white sm:text-2xl">
                  أرسل سؤالاً علمياً أو تربوياً
                </h3>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="qa-sender"
                    className="block text-xs font-medium text-[#D5CEC0]"
                  >
                    الاسم (اختياري)
                  </label>
                  <input
                    id="qa-sender"
                    type="text"
                    maxLength={120}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="مثال: أبو محمد — المحرق"
                    className="mt-1.5 w-full rounded-md border border-[#C89B54]/25 bg-[#0A1622] px-3.5 py-2.5 text-sm text-white placeholder:text-[#D5CEC0]/50 focus:border-[#C89B54] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="qa-category"
                    className="block text-xs font-medium text-[#D5CEC0]"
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
                    className="mt-1.5 w-full rounded-md border border-[#C89B54]/25 bg-[#0A1622] px-3.5 py-2.5 text-sm text-white focus:border-[#C89B54] focus:outline-none"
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
                    className="block text-xs font-medium text-[#D5CEC0]"
                  >
                    نص السؤال
                  </label>
                  <textarea
                    id="qa-text"
                    rows={4}
                    maxLength={2000}
                    value={questionText}
                    onChange={(e) => {
                      setQuestionText(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="اكتب سؤالك هنا وسيقترح الأرشيف إجابات مشابهة فوراً..."
                    className="mt-1.5 w-full rounded-md border border-[#C89B54]/25 bg-[#0A1622] px-3.5 py-2.5 text-sm leading-relaxed text-white placeholder:text-[#D5CEC0]/50 focus:border-[#C89B54] focus:outline-none"
                  />
                  {formError && (
                    <p className="mt-1.5 text-xs font-medium text-amber-300">
                      {formError}
                    </p>
                  )}
                </div>

                {/* Real-time Smart Matcher */}
                {liveSuggestedMatches.length > 0 && (
                  <div className="rounded-md border border-[#C89B54]/30 bg-[#152B40] p-3">
                    <p className="text-[11px] font-semibold text-[#E2B974]">
                      إجابات من الأرشيف ذات صلة بسؤالك:
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {liveSuggestedMatches.map((m) => (
                        <li key={m.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenIds((prev) => ({ ...prev, [m.id]: true }));
                              setSelectedCategory('الكل');
                            }}
                            className="w-full cursor-pointer text-right text-xs text-[#F8F4EC] underline-offset-4 hover:text-[#E2B974] hover:underline"
                          >
                            {m.question}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <button
                  type="submit"
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#C89B54] px-5 py-3 text-sm font-semibold text-[#0A1622] transition-colors hover:bg-[#D9B06D]"
                >
                  <Send className="h-4 w-4" />
                  <span>إرسال السؤال للأرشيف</span>
                </button>

                {submittedNotice && (
                  <div className="flex items-center gap-2 rounded-md border border-emerald-400/30 bg-emerald-950/50 px-3.5 py-2.5 text-xs font-medium text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>تم استلام سؤالك وتسجيله بنجاح في قائمة المراجعة.</span>
                  </div>
                )}
              </form>

              {userQuestions.length > 0 && (
                <div className="mt-6 border-t border-[#C89B54]/20 pt-5">
                  <h4 className="text-xs font-semibold text-[#E2B974]">
                    الأسئلة المرسلة حديثاً (قيد المراجعة)
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {userQuestions.slice(0, 4).map((uq) => (
                      <li
                        key={uq.id}
                        className="rounded-md border border-[#C89B54]/20 bg-[#0A1622] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between text-[#E2B974]">
                          <span>{uq.senderName}</span>
                          <span>{uq.category}</span>
                        </div>
                        <p className="mt-1.5 leading-relaxed text-[#F8F4EC]">
                          {uq.question}
                        </p>
                        <span className="mt-1 block text-[11px] text-[#D5CEC0]">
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
