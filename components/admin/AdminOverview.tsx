'use client';

import {
  ArrowLeft,
  BookOpen,
  Headphones,
  HelpCircle,
  ImageIcon,
  Landmark,
  ListTree,
  MessageSquareMore,
  Pencil,
  PlusCircle,
  ShieldCheck,
  Trash2,
  Video,
  Zap,
} from 'lucide-react';
import type { CmsState } from '@/lib/cms-types';
import type { AdminTabKey } from './AdminShell';

interface AdminOverviewProps {
  cms: CmsState;
  purgingCache: boolean;
  onPurgeCache: () => void;
  onNavigateTab: (tab: AdminTabKey) => void;
}

export default function AdminOverview({
  cms,
  purgingCache,
  onPurgeCache,
  onNavigateTab,
}: AdminOverviewProps) {
  const unreadInquiries = cms.inquiries.filter((inq) => inq.status === 'جديد');

  const statCards: {
    key: AdminTabKey;
    label: string;
    value: number;
    actionLabel: string;
    icon: typeof BookOpen;
    iconBg: string;
    iconColor: string;
    highlightNumber?: boolean;
  }[] = [
    {
      key: 'audio',
      label: 'الصوتيات والمحاضرات',
      value: cms.audioLectures.length,
      actionLabel: 'إدارة الصوتيات',
      icon: Headphones,
      iconBg: 'bg-[#EEF2FF]',
      iconColor: 'text-[#1E40AF]',
    },
    {
      key: 'books',
      label: 'الكتب والمؤلفات',
      value: cms.books.length,
      actionLabel: 'إدارة الكتب',
      icon: BookOpen,
      iconBg: 'bg-[#ECFDF5]',
      iconColor: 'text-[#047857]',
    },
    {
      key: 'videos',
      label: 'المرئيات والخطب',
      value: cms.youtubeVideos.length + cms.fridaySermons.length,
      actionLabel: 'إدارة الميديا',
      icon: Video,
      iconBg: 'bg-[#F0F9FF]',
      iconColor: 'text-[#0369A1]',
    },
    {
      key: 'gallery',
      label: 'ألبوم الصور والمعالم',
      value: cms.gallery.length,
      actionLabel: 'إدارة الصور',
      icon: ImageIcon,
      iconBg: 'bg-[#FAF5FF]',
      iconColor: 'text-[#7E22CE]',
    },
    {
      key: 'bio',
      label: 'السيرة والمؤسسات',
      value:
        cms.bioStages.length +
        cms.institutions.length +
        (cms.agencies?.length ?? 0),
      actionLabel: 'إدارة السيرة',
      icon: Landmark,
      iconBg: 'bg-[#FFF7ED]',
      iconColor: 'text-[#C2410C]',
    },
    {
      key: 'qa',
      label: 'الأسئلة والفتاوى',
      value: cms.qaItems.length,
      actionLabel: 'إدارة الأسئلة',
      icon: HelpCircle,
      iconBg: 'bg-[#F0FDF4]',
      iconColor: 'text-[#15803D]',
    },
    {
      key: 'menus',
      label: 'القوائم والروابط',
      value: cms.menus.filter((m) => m.placement !== 'portal').length,
      actionLabel: 'إدارة القوائم',
      icon: ListTree,
      iconBg: 'bg-[#F3F4F6]',
      iconColor: 'text-[#374151]',
    },
    {
      key: 'inquiries',
      label: 'استفسارات جديدة',
      value: unreadInquiries.length,
      actionLabel: 'معالجة الأسئلة',
      icon: MessageSquareMore,
      iconBg: 'bg-[#FFFBEB]',
      iconColor: 'text-[#D97706]',
      highlightNumber: unreadInquiries.length > 0,
    },
  ];

  const renderAuditIcon = (kind: string) => {
    switch (kind) {
      case 'create':
        return <PlusCircle className="h-4 w-4 text-emerald-600" />;
      case 'delete':
        return <Trash2 className="h-4 w-4 text-rose-600" />;
      case 'cache':
        return <Zap className="h-4 w-4 text-[#D4A338]" />;
      case 'inquiry':
        return <MessageSquareMore className="h-4 w-4 text-sky-600" />;
      default:
        return <Pencil className="h-4 w-4 text-[#0A3634]" />;
    }
  };

  return (
    <div className="min-w-0 space-y-5">
      {/* Dark Emerald Welcome Banner */}
      <section className="rounded-2xl bg-[#0A3634] p-5 text-white shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#D4A338]">
              أهلاً بك في لوحة الإدارة
            </p>
            <h1 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
              إدارة {cms.settings.siteBrandTitle}
            </h1>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#CFE0DF] sm:text-sm">
              منظومة إدارة المحتوى المباشر للموقع العلمي — جميع الأقسام مرتبطة
              فوراً بواجهة الزوار، وإصدار الكاش الحالي{' '}
              <span className="font-bold text-[#D4A338] tabular-nums">
                #{cms.settings.cacheVersion}
              </span>
              .
            </p>
          </div>

          <button
            type="button"
            onClick={onPurgeCache}
            disabled={purgingCache}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#D4A338] px-4 py-2.5 text-xs font-extrabold text-[#0A3634] shadow-sm transition-colors hover:bg-[#C6952B] disabled:opacity-60 sm:text-sm"
          >
            <Zap className={`h-4 w-4 ${purgingCache ? 'animate-spin' : ''}`} />
            <span>
              {purgingCache
                ? 'جارٍ تحديث الكاش...'
                : 'تفريغ الكاش وتحديث الموقع'}
            </span>
          </button>
        </div>
      </section>

      {/* Live Statistics Grid */}
      <section aria-label="إحصائيات أقسام الموقع">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.key}
                className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#6B7280]">
                      {card.label}
                    </p>
                    <p
                      className={`mt-1.5 text-2xl font-extrabold tabular-nums ${
                        card.highlightNumber ? 'text-[#D97706]' : 'text-[#111827]'
                      }`}
                    >
                      {card.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.iconBg} ${card.iconColor}`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                </div>

                <div className="mt-3.5 border-t border-[#F3F4F6] pt-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigateTab(card.key)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#0A3634] transition-colors hover:text-[#D4A338]"
                  >
                    <span>{card.actionLabel}</span>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom 2-Column Activity Grid */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Latest Inquiries */}
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-[#F3F4F6] pb-4">
            <div className="flex items-center gap-2">
              <MessageSquareMore className="h-5 w-5 text-[#D97706]" />
              <h2 className="text-base font-bold text-[#111827]">
                أحدث الاستفسارات الواردة
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('inquiries')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#0A3634] hover:text-[#D4A338]"
            >
              <span>عرض الكل</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          </div>

          {cms.inquiries.length === 0 ? (
            <div className="flex min-h-[180px] items-center justify-center text-center text-sm text-[#6B7280]">
              لا توجد استفسارات جديدة بانتظار الرد.
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#F3F4F6]">
              {cms.inquiries.slice(0, 4).map((inq) => (
                <li key={inq.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0A3634]">
                      {inq.senderName} ·{' '}
                      <span className="font-normal text-[#6B7280]">
                        {inq.category}
                      </span>
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        inq.status === 'جديد'
                          ? 'bg-[#FFFBEB] text-[#B45309]'
                          : inq.status === 'منشور'
                            ? 'bg-[#ECFDF5] text-[#047857]'
                            : 'bg-[#F3F4F6] text-[#374151]'
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#374151]">
                    {inq.question}
                  </p>
                  <p className="mt-1 text-[11px] text-[#9CA3AF] tabular-nums">
                    {inq.submittedAt}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Audit Log */}
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-[#F3F4F6] pb-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#0A3634]" />
              <h2 className="text-base font-bold text-[#111827]">
                سجل النشاطات والعمليات الرقابية (Audit Log)
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('audit')}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#0A3634] hover:text-[#D4A338]"
            >
              <span>عرض السجل</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
          </div>

          {cms.auditLogs.length === 0 ? (
            <div className="flex min-h-[180px] items-center justify-center text-center text-sm text-[#6B7280]">
              لا توجد عمليات مسجلة بعد.
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {cms.auditLogs.slice(0, 5).map((log) => (
                <li
                  key={log.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#F3F4F6] bg-[#F9FAFB] p-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E5E7EB]">
                      {renderAuditIcon(log.kind)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-[#111827]">
                          {log.action}
                        </span>
                        <span className="text-[11px] font-medium text-[#6B7280]">
                          · {log.section}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#4B5563]">
                        {log.details}
                      </p>
                      <span className="mt-1 block text-[11px] text-[#9CA3AF] tabular-nums">
                        {log.actor} · {log.timestamp}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
