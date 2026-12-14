'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  ExternalLink,
  Feather,
  Globe,
  Headphones,
  HelpCircle,
  ImageIcon,
  Landmark,
  LayoutDashboard,
  ListTree,
  LogIn,
  LogOut,
  Menu,
  MessageSquareMore,
  Mic2,
  Palette,
  ShieldCheck,
  Video,
  X,
  Zap,
} from 'lucide-react';

export type AdminTabKey =
  | 'overview'
  | 'menus'
  | 'appearance'
  | 'bio'
  | 'audio'
  | 'videos'
  | 'sermons'
  | 'books'
  | 'gallery'
  | 'qa'
  | 'inquiries'
  | 'audit';

interface AdminShellProps {
  activeTab: AdminTabKey;
  onSelectTab: (tab: AdminTabKey) => void;
  siteBrandTitle: string;
  unreadInquiriesCount: number;
  purgingCache: boolean;
  onPurgeCache: () => void;
  adminDisplayName?: string | null;
  onSignOut?: () => void;
  children: React.ReactNode;
}

interface NavGroup {
  groupLabel?: string;
  items: {
    key: AdminTabKey;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[];
}

export default function AdminShell({
  activeTab,
  onSelectTab,
  siteBrandTitle,
  unreadInquiriesCount,
  purgingCache,
  onPurgeCache,
  adminDisplayName,
  onSignOut,
  children,
}: AdminShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navGroups: NavGroup[] = [
    {
      items: [
        {
          key: 'overview',
          label: 'الرئيسية والإحصائيات',
          icon: LayoutDashboard,
        },
      ],
    },
    {
      groupLabel: 'إدارة القوائم والمظهر',
      items: [
        {
          key: 'menus',
          label: 'القوائم (الأفقية والعمودية)',
          icon: ListTree,
        },
        {
          key: 'appearance',
          label: 'إدارة القوالب والثيمات',
          icon: Palette,
        },
      ],
    },
    {
      groupLabel: 'إدارة المحتوى',
      items: [
        {
          key: 'bio',
          label: 'السيرة الذاتية والمؤسسات',
          icon: Landmark,
        },
        {
          key: 'audio',
          label: 'الصوتيات (صوت الشيعة)',
          icon: Headphones,
        },
        {
          key: 'videos',
          label: 'المرئيات (يوتيوب)',
          icon: Video,
        },
        {
          key: 'sermons',
          label: 'خطب الجمعة',
          icon: Mic2,
        },
        {
          key: 'books',
          label: 'الكتب والمؤلفات',
          icon: BookOpen,
        },
        {
          key: 'gallery',
          label: 'ألبوم الصور والمعالم',
          icon: ImageIcon,
        },
        {
          key: 'qa',
          label: 'الأسئلة والفتاوى',
          icon: HelpCircle,
        },
      ],
    },
    {
      groupLabel: 'الرسائل والرقابة',
      items: [
        {
          key: 'inquiries',
          label: 'الاستفسارات الواردة',
          icon: MessageSquareMore,
          badge: unreadInquiriesCount > 0 ? unreadInquiriesCount : undefined,
        },
        {
          key: 'audit',
          label: 'سجل النشاطات (Audit Log)',
          icon: ShieldCheck,
        },
      ],
    },
  ];

  const handleSelect = (key: AdminTabKey) => {
    onSelectTab(key);
    setMobileMenuOpen(false);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#0A3634] text-white">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D4A338] text-[#0A3634] shadow-xs">
            <Feather className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-bold text-white">
              لوحة الإدارة الذكية
            </div>
            <div className="truncate text-[11px] text-[#9BC2BF]">
              إدارة المحتوى المباشر
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="إغلاق القائمة الجانبية"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-white/80 hover:bg-white/10 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation groups */}
      <nav
        aria-label="أقسام لوحة التحكم"
        className="flex-1 space-y-3.5 overflow-y-auto px-2.5 py-3.5 [scrollbar-width:thin] [scrollbar-color:rgba(212,163,56,0.35)_transparent]"
      >
        {navGroups.map((group, gIdx) => (
          <div key={gIdx}>
            {group.groupLabel && (
              <div className="mb-2 px-3 text-[11px] font-semibold text-[#87B3AF]">
                {group.groupLabel}
              </div>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.key;
                return (
                  <li key={item.key}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item.key)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-right text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#D4A338] text-[#0A3634] shadow-xs'
                          : 'text-[#E5F0EF] hover:bg-[#114845] hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-[#0A3634]' : 'text-[#9BC2BF]'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>

                      {item.badge !== undefined && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                            active
                              ? 'bg-[#0A3634] text-[#D4A338]'
                              : 'bg-[#D4A338] text-[#0A3634]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom footer in sidebar */}
      <div className="space-y-2 border-t border-white/10 p-3">
        {adminDisplayName && (
          <div className="rounded-xl bg-[#072B29] px-3 py-2 text-[11px] text-[#CFE0DF]">
            <div className="text-[10px] text-[#87B3AF]">جلسة محمية نشطة:</div>
            <div className="truncate font-semibold text-white">
              {adminDisplayName}
            </div>
          </div>
        )}
        {onSignOut ? (
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-white/15 bg-[#072B29] px-3.5 py-2.5 text-xs font-medium text-[#CFE0DF] transition-colors hover:border-[#D4A338]/60 hover:text-white"
          >
            <span>تسجيل الخروج</span>
            <LogOut className="h-4 w-4 text-[#D4A338]" />
          </button>
        ) : (
          <Link
            href="/admin/login"
            className="flex items-center justify-between rounded-xl border border-white/15 bg-[#072B29] px-3.5 py-2.5 text-xs font-medium text-[#CFE0DF] transition-colors hover:border-[#D4A338]/60 hover:text-white"
          >
            <span>بوابة تسجيل الدخول</span>
            <LogIn className="h-4 w-4 text-[#D4A338]" />
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-[#F4F6F8]">
      {/* Fixed Right Sidebar on Desktop */}
      <aside className="hidden w-[236px] shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen xl:w-[252px]">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="h-full w-64 max-w-[82vw] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top White Utility Bar matching screenshot */}
        <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white/95 px-4 py-2.5 backdrop-blur-xs sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Right cluster: Mobile menu + Preview site + Site badge */}
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="فتح قائمة لوحة التحكم"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#0A3634] hover:bg-[#EDF5F3] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D1E3DF] bg-[#EDF5F3] px-3 py-1.5 text-xs font-bold text-[#0A3634] transition-colors hover:bg-[#DFECE9]"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>معاينة الموقع الرئيسي</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>

              <div className="hidden max-w-[240px] items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-1.5 text-xs font-bold text-[#1F2937] sm:inline-flex">
                <Feather className="h-3.5 w-3.5 shrink-0 text-[#D4A338]" />
                <span className="truncate">{siteBrandTitle}</span>
              </div>
            </div>

            {/* Left cluster: Cache purge button */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={onPurgeCache}
                disabled={purgingCache}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D4A338] bg-[#FFFBEB] px-3 py-1.5 text-xs font-bold text-[#92400E] transition-colors hover:bg-[#FEF3C7] disabled:opacity-60"
              >
                <Zap className={`h-3.5 w-3.5 text-[#D4A338] ${purgingCache ? 'animate-spin' : ''}`} />
                <span>{purgingCache ? 'جارٍ التحديث...' : 'تفريغ الكاش'}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Panel */}
        <main className="min-w-0 flex-1 p-4 sm:p-5 lg:p-6">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
