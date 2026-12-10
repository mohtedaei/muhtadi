'use client';

import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  MessageSquareMore,
  Pencil,
  PlusCircle,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Zap,
} from 'lucide-react';
import type { CmsState, IncomingInquiryItem, QAEntryItem } from '@/lib/cms-types';

interface AdminInquiriesAuditProps {
  mode: 'inquiries' | 'audit';
  cms: CmsState;
  saving: boolean;
  onSaveState: (
    next: CmsState,
    audit: {
      action: string;
      section: string;
      details: string;
      kind: 'create' | 'update' | 'delete' | 'inquiry';
    }
  ) => Promise<void>;
  onReviewInquiry?: (inquiry: IncomingInquiryItem, reply: string) => Promise<void>;
  onPublishInquiry?: (
    inquiry: IncomingInquiryItem,
    answer: string,
    reference: string
  ) => Promise<void>;
  onDeleteInquiry?: (inquiry: IncomingInquiryItem) => Promise<void>;
  onClearAuditLogs?: () => Promise<void>;
}

export default function AdminInquiriesAudit({
  mode,
  cms,
  saving,
  onSaveState,
  onReviewInquiry,
  onPublishInquiry,
  onDeleteInquiry,
  onClearAuditLogs,
}: AdminInquiriesAuditProps) {
  const [statusFilter, setStatusFilter] = useState<
    'الكل' | IncomingInquiryItem['status']
  >('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [refDrafts, setRefDrafts] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [auditFilter, setAuditFilter] = useState<string>('الكل');
  const [confirmClearAudit, setConfirmClearAudit] = useState(false);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim();
    return cms.inquiries.filter((inq) => {
      const sMatch = statusFilter === 'الكل' || inq.status === statusFilter;
      const tMatch =
        !q ||
        inq.senderName.includes(q) ||
        inq.question.includes(q) ||
        inq.category.includes(q);
      return sMatch && tMatch;
    });
  }, [cms.inquiries, statusFilter, searchQuery]);

  const filteredAudit = useMemo(() => {
    const q = searchQuery.trim();
    return cms.auditLogs.filter((log) => {
      const kMatch = auditFilter === 'الكل' || log.kind === auditFilter;
      const tMatch =
        !q ||
        log.action.includes(q) ||
        log.section.includes(q) ||
        log.details.includes(q);
      return kMatch && tMatch;
    });
  }, [cms.auditLogs, auditFilter, searchQuery]);

  const handleMarkReviewed = async (inq: IncomingInquiryItem) => {
    const reply = (replyDrafts[inq.id] ?? inq.adminReply ?? '').trim();
    if (onReviewInquiry) {
      await onReviewInquiry(inq, reply);
      return;
    }
    const nextInquiries = cms.inquiries.map((item) =>
      item.id === inq.id
        ? { ...item, status: 'تمت المراجعة' as const, adminReply: reply }
        : item
    );
    await onSaveState(
      { ...cms, inquiries: nextInquiries },
      {
        action: 'مراجعة استفسار زائر',
        section: 'الاستفسارات الواردة',
        details: `تمت مراجعة سؤال «${inq.senderName}»`,
        kind: 'inquiry',
      }
    );
  };

  const handlePublishToQA = async (inq: IncomingInquiryItem) => {
    const answer = (replyDrafts[inq.id] ?? inq.adminReply ?? '').trim();
    if (!answer) return;
    const reference =
      (refDrafts[inq.id] ?? '').trim() ||
      'إجابة محررة من مكتب سماحة الشيخ المهتدي البحراني';

    if (onPublishInquiry) {
      await onPublishInquiry(inq, answer, reference);
      return;
    }

    const newQA: QAEntryItem = {
      id: `qa-${Date.now()}`,
      question: inq.question,
      category: inq.category,
      answer,
      reference,
    };

    const nextInquiries = cms.inquiries.map((item) =>
      item.id === inq.id
        ? { ...item, status: 'منشور' as const, adminReply: answer }
        : item
    );

    await onSaveState(
      {
        ...cms,
        qaItems: [newQA, ...cms.qaItems],
        inquiries: nextInquiries,
      },
      {
        action: 'اعتماد ونشر استفسار في الأسئلة والأجوبة',
        section: 'الأسئلة والفتاوى',
        details: `نُشر سؤال «${inq.senderName}» مباشرة في الواجهة`,
        kind: 'create',
      }
    );
  };

  const handleDeleteInquiry = async (inq: IncomingInquiryItem) => {
    setConfirmDeleteId(null);
    if (onDeleteInquiry) {
      await onDeleteInquiry(inq);
      return;
    }
    await onSaveState(
      { ...cms, inquiries: cms.inquiries.filter((i) => i.id !== inq.id) },
      {
        action: 'حذف استفسار وارد',
        section: 'الاستفسارات الواردة',
        details: `حذف رسالة من «${inq.senderName}»`,
        kind: 'delete',
      }
    );
  };

  const handleClearAudit = async () => {
    setConfirmClearAudit(false);
    if (onClearAuditLogs) {
      await onClearAuditLogs();
      return;
    }
    await onSaveState(
      { ...cms, auditLogs: [] },
      {
        action: 'تصفية سجل النشاطات القديم',
        section: 'سجل النشاطات',
        details: 'تمت أرشفة وتنظيف السجلات السابقة.',
        kind: 'update',
      }
    );
  };

  if (mode === 'audit') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:p-6">
          <div>
            <h1 className="text-xl font-extrabold text-[#111827]">
              سجل النشاطات والعمليات الرقابية (Audit Log)
            </h1>
            <p className="mt-1 text-xs text-[#6B7280]">
              توثيق آلي لجميع عمليات الإضافة والتعديل والحذف وتفريغ الكاش واستقبال
              الاستفسارات.
            </p>
          </div>

          {!confirmClearAudit ? (
            <button
              type="button"
              onClick={() => setConfirmClearAudit(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D1D5DB] bg-white px-4 py-2 text-xs font-bold text-[#374151] hover:bg-[#F9FAFB]"
            >
              <Trash2 className="h-3.5 w-3.5 text-rose-600" />
              <span>تنظيف السجل</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClearAudit}
                className="cursor-pointer rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white"
              >
                تأكيد التنظيف
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAudit(false)}
                className="cursor-pointer rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2 text-xs font-semibold"
              >
                إلغاء
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-xs sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: 'الكل', label: 'جميع العمليات' },
                { key: 'create', label: 'إضافة' },
                { key: 'update', label: 'تعديل' },
                { key: 'delete', label: 'حذف' },
                { key: 'cache', label: 'الكاش' },
                { key: 'inquiry', label: 'الاستفسارات' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setAuditFilter(opt.key)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold ${
                  auditFilter === opt.key
                    ? 'bg-[#0A3634] text-white'
                    : 'bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في السجل..."
              className="w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] py-2 pr-9 pl-3 text-xs focus:border-[#0A3634] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs">
          {filteredAudit.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#6B7280]">
              لا توجد عمليات مطابقة للبحث في السجل.
            </div>
          ) : (
            <ul className="divide-y divide-[#F3F4F6]">
              {filteredAudit.map((log) => (
                <li key={log.id} className="flex items-start justify-between gap-4 py-3.5">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F9FAFB]">
                      {log.kind === 'create' && (
                        <PlusCircle className="h-4 w-4 text-emerald-600" />
                      )}
                      {log.kind === 'delete' && (
                        <Trash2 className="h-4 w-4 text-rose-600" />
                      )}
                      {log.kind === 'cache' && (
                        <Zap className="h-4 w-4 text-[#D4A338]" />
                      )}
                      {log.kind === 'inquiry' && (
                        <MessageSquareMore className="h-4 w-4 text-sky-600" />
                      )}
                      {log.kind === 'update' && (
                        <Pencil className="h-4 w-4 text-[#0A3634]" />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#111827]">
                          {log.action}
                        </span>
                        <span className="rounded bg-[#EDF5F3] px-2 py-0.5 text-[11px] font-semibold text-[#0A3634]">
                          {log.section}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#4B5563]">{log.details}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-left text-[11px] text-[#6B7280] tabular-nums">
                    <div className="font-semibold text-[#374151]">{log.actor}</div>
                    <div>{log.timestamp}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  // INQUIRIES MODE
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:p-6">
        <div>
          <h1 className="text-xl font-extrabold text-[#111827]">
            الاستفسارات والأسئلة الواردة من الزوار
          </h1>
          <p className="mt-1 text-xs text-[#6B7280]">
            الرسائل المرسلة من نموذج «السؤال والجواب» في الواجهة الأمامية، مع إمكانية
            الإجابة ونشرها مباشرة في الموقع.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-[#EDF5F3] px-3.5 py-2 text-xs font-bold text-[#0A3634] tabular-nums">
          <ShieldCheck className="h-4 w-4 text-[#0A3634]" />
          <span>الإجمالي: {cms.inquiries.length}</span>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5">
          {(['الكل', 'جديد', 'تمت المراجعة', 'منشور'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                statusFilter === status
                  ? 'bg-[#0A3634] text-white'
                  : 'bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث باسم السائل أو السؤال..."
            className="w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] py-2 pr-9 pl-3 text-xs focus:border-[#0A3634] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {filteredInquiries.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-12 text-center shadow-xs">
          <MessageSquareMore className="mx-auto h-8 w-8 text-[#9CA3AF]" />
          <p className="mt-3 text-sm font-semibold text-[#374151]">
            لا توجد استفسارات في هذا التصنيف حالياً
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
            عند إرسال أي سؤال جديد من الواجهة الرئيسية سيظهر هنا فوراً.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInquiries.map((inq) => {
            const draftVal = replyDrafts[inq.id] ?? inq.adminReply ?? '';
            return (
              <article
                key={inq.id}
                className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3F4F6] pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#0A3634]">
                        {inq.senderName}
                      </span>
                      <span className="rounded bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-semibold text-[#4B5563]">
                        {inq.category}
                      </span>
                    </div>
                    <span className="mt-1 block text-[11px] text-[#9CA3AF] tabular-nums">
                      أُرسل بتاريخ {inq.submittedAt}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                        inq.status === 'جديد'
                          ? 'bg-[#FFFBEB] text-[#B45309]'
                          : inq.status === 'منشور'
                            ? 'bg-[#ECFDF5] text-[#047857]'
                            : 'bg-[#F3F4F6] text-[#374151]'
                      }`}
                    >
                      {inq.status}
                    </span>

                    {confirmDeleteId === inq.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDeleteInquiry(inq)}
                          className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          حذف
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="cursor-pointer rounded-lg border border-[#D1D5DB] px-2 py-1 text-[11px]"
                        >
                          إلغاء
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(inq.id)}
                        aria-label="حذف الاستفسار"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] text-rose-600 hover:border-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="mt-4 rounded-xl bg-[#F9FAFB] p-4 text-sm font-semibold leading-relaxed text-[#111827]">
                  {inq.question}
                </p>

                <div className="mt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#374151]">
                      الإجابة أو التعليق الإداري
                    </label>
                    <textarea
                      rows={3}
                      value={draftVal}
                      onChange={(e) =>
                        setReplyDrafts({ ...replyDrafts, [inq.id]: e.target.value })
                      }
                      placeholder="اكتب الإجابة الشرعية أو التربوية لاعتمادها..."
                      className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2 text-sm focus:border-[#0A3634] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#374151]">
                      المرجع العلمي (عند النشر في الواجهة)
                    </label>
                    <input
                      type="text"
                      value={refDrafts[inq.id] ?? ''}
                      onChange={(e) =>
                        setRefDrafts({ ...refDrafts, [inq.id]: e.target.value })
                      }
                      placeholder="مثال: كتاب ١٠٠ سؤال وجواب للشباب"
                      className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2 text-xs focus:border-[#0A3634] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleMarkReviewed(inq)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2 text-xs font-bold text-[#374151] hover:bg-[#F9FAFB]"
                    >
                      <Check className="h-3.5 w-3.5 text-[#0A3634]" />
                      <span>حفظ كـ «تمت المراجعة»</span>
                    </button>

                    <button
                      type="button"
                      disabled={saving || !draftVal.trim() || inq.status === 'منشور'}
                      onClick={() => handlePublishToQA(inq)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#D4A338] px-4 py-2 text-xs font-extrabold text-[#0A3634] hover:bg-[#C6952B] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {inq.status === 'منشور' ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>تم النشر في الواجهة</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5" />
                          <span>اعتماد ونشر في «السؤال والجواب»</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
