'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import type {
  CmsState,
  CuratedQuoteEntry,
  HeroShowcaseEntry,
  NavMenuItem,
  SiteAppearanceSettings,
} from '@/lib/cms-types';
import { DEFAULT_PORTAL_MENUS } from '@/lib/cms-defaults';
import { IMAGE_ASSET_OPTIONS } from '@/lib/image-registry';
import { sanitizeHref, sanitizeImageSrc, stripControlChars } from '@/lib/url-safety';

interface AdminMenusAppearanceProps {
  mode: 'menus' | 'appearance';
  cms: CmsState;
  saving: boolean;
  onSaveState: (
    next: CmsState,
    audit: {
      action: string;
      section: string;
      details: string;
      kind: 'create' | 'update' | 'delete';
    }
  ) => Promise<void>;
  onPurgeCache: () => void;
  onResetDefaults: () => Promise<void>;
}

const PORTAL_ICON_OPTIONS: {
  value: NonNullable<NavMenuItem['iconKey']>;
  label: string;
}[] = [
  { value: 'landmark', label: 'معلم / السيرة' },
  { value: 'headphones', label: 'سماعات / صوتيات' },
  { value: 'video', label: 'فيديو / مرئيات' },
  { value: 'mic', label: 'ميكروفون / خطب' },
  { value: 'book', label: 'كتاب / مؤلفات' },
  { value: 'image', label: 'صورة / معرض' },
  { value: 'help', label: 'استفهام / أسئلة' },
];

export default function AdminMenusAppearance({
  mode,
  cms,
  saving,
  onSaveState,
  onPurgeCache,
  onResetDefaults,
}: AdminMenusAppearanceProps) {
  // Menus tab state
  const [menuZone, setMenuZone] = useState<'header' | 'footer' | 'portal' | 'hero'>('header');
  const [editingMenu, setEditingMenu] = useState<NavMenuItem | null>(null);
  const [isNewMenu, setIsNewMenu] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Hero quotes & showcases editor state
  const [editingQuote, setEditingQuote] = useState<CuratedQuoteEntry | null>(null);
  const [isNewQuote, setIsNewQuote] = useState(false);
  const [editingShowcase, setEditingShowcase] = useState<HeroShowcaseEntry | null>(null);
  const [isNewShowcase, setIsNewShowcase] = useState(false);
  const [modalError, setModalError] = useState('');

  // Appearance settings state (tracked via draft synced when cms changes)
  const [settingsDraft, setSettingsDraft] = useState<SiteAppearanceSettings>(
    cms.settings
  );
  const [lastSyncedVersion, setLastSyncedVersion] = useState<number>(
    cms.settings.cacheVersion
  );
  const [confirmReset, setConfirmReset] = useState(false);

  if (cms.settings.cacheVersion !== lastSyncedVersion) {
    setLastSyncedVersion(cms.settings.cacheVersion);
    setSettingsDraft(cms.settings);
  }

  // Filtered menus by zone
  const zoneMenus = cms.menus.filter((m) => m.placement === menuZone);

  const handleOpenNewMenu = () => {
    if (menuZone === 'hero') return;
    setModalError('');
    setIsNewMenu(true);
    setEditingMenu({
      id: `menu-${Date.now()}`,
      label: '',
      href: '#biography',
      placement: menuZone,
      sub: menuZone === 'portal' ? 'قسم جديد' : undefined,
      iconKey: menuZone === 'portal' ? 'book' : undefined,
    });
  };

  const handleSaveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMenu) return;
    const cleanLabel = stripControlChars(editingMenu.label).trim();
    const cleanHref = sanitizeHref(editingMenu.href, '');
    if (!cleanLabel) {
      setModalError('يرجى إدخال النص الظاهر للزائر.');
      return;
    }
    if (!cleanHref) {
      setModalError('الرابط غير صالح. يُسمح فقط بالروابط الداخلية (# أو /) أو روابط http/https.');
      return;
    }

    const sanitizedItem: NavMenuItem = {
      ...editingMenu,
      label: cleanLabel,
      href: cleanHref,
      sub: editingMenu.sub ? stripControlChars(editingMenu.sub).trim() : undefined,
    };

    const updatedMenus = isNewMenu
      ? [...cms.menus, sanitizedItem]
      : cms.menus.map((m) => (m.id === sanitizedItem.id ? sanitizedItem : m));

    await onSaveState(
      { ...cms, menus: updatedMenus },
      {
        action: isNewMenu ? 'إضافة عنصر قائمة' : 'تحديث عنصر قائمة',
        section: 'إدارة القوائم',
        details: `العنصر «${sanitizedItem.label}» (${sanitizedItem.href})`,
        kind: isNewMenu ? 'create' : 'update',
      }
    );
    setModalError('');
    setEditingMenu(null);
    setIsNewMenu(false);
  };

  const handleMoveMenu = async (id: string, dir: -1 | 1) => {
    const zoneIndices: number[] = [];
    cms.menus.forEach((m, i) => {
      if (m.placement === menuZone) zoneIndices.push(i);
    });
    const posInZone = zoneIndices.findIndex((idx) => cms.menus[idx].id === id);
    const targetPos = posInZone + dir;
    if (posInZone === -1 || targetPos < 0 || targetPos >= zoneIndices.length) {
      return;
    }

    const nextMenus = [...cms.menus];
    const idxA = zoneIndices[posInZone];
    const idxB = zoneIndices[targetPos];
    [nextMenus[idxA], nextMenus[idxB]] = [nextMenus[idxB], nextMenus[idxA]];

    await onSaveState(
      { ...cms, menus: nextMenus },
      {
        action: 'إعادة ترتيب القائمة',
        section: 'إدارة القوائم',
        details: `تعديل موضع الرابط «${cms.menus[idxA].label}»`,
        kind: 'update',
      }
    );
  };

  const handleDeleteMenu = async (item: NavMenuItem) => {
    const nextMenus = cms.menus.filter((m) => m.id !== item.id);
    setConfirmDeleteId(null);
    await onSaveState(
      { ...cms, menus: nextMenus },
      {
        action: 'حذف عنصر من القائمة',
        section: 'إدارة القوائم',
        details: `حذف الرابط «${item.label}»`,
        kind: 'delete',
      }
    );
  };

  const missingDefaultPortals = DEFAULT_PORTAL_MENUS.filter(
    (defItem) =>
      !cms.menus.some(
        (m) =>
          m.placement === 'portal' &&
          (m.id === defItem.id || m.href === defItem.href)
      )
  );

  const handleRestoreDefaultPortals = async () => {
    if (missingDefaultPortals.length === 0) return;
    const nextMenus = [...cms.menus, ...missingDefaultPortals];
    await onSaveState(
      { ...cms, menus: nextMenus },
      {
        action: 'استعادة بطاقات الوصول السريع الافتراضية',
        section: 'إدارة القوائم',
        details: `تمت استعادة ${missingDefaultPortals.length} بطاقة وصول سريع افتراضية.`,
        kind: 'create',
      }
    );
  };

  const handleSaveQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuote || !editingQuote.text.trim()) return;
    const nextQuotes = isNewQuote
      ? [...cms.heroQuotes, editingQuote]
      : cms.heroQuotes.map((q) => (q.id === editingQuote.id ? editingQuote : q));
    await onSaveState(
      { ...cms, heroQuotes: nextQuotes },
      {
        action: isNewQuote ? 'إضافة إضاءة فكرية' : 'تحديث إضاءة فكرية',
        section: 'الواجهة الرئيسية',
        details: editingQuote.source || editingQuote.text.slice(0, 40),
        kind: isNewQuote ? 'create' : 'update',
      }
    );
    setEditingQuote(null);
    setIsNewQuote(false);
  };

  const handleDeleteQuote = async (quote: CuratedQuoteEntry) => {
    const nextQuotes = cms.heroQuotes.filter((q) => q.id !== quote.id);
    setConfirmDeleteId(null);
    await onSaveState(
      { ...cms, heroQuotes: nextQuotes },
      {
        action: 'حذف إضاءة فكرية',
        section: 'الواجهة الرئيسية',
        details: quote.text.slice(0, 40),
        kind: 'delete',
      }
    );
  };

  const handleSaveShowcase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingShowcase || !editingShowcase.label.trim()) return;
    const rawCustom = editingShowcase.customImageUrl?.trim() ?? '';
    let safeCustom: string | undefined;
    if (rawCustom) {
      const checked = sanitizeImageSrc(rawCustom);
      if (!checked) {
        setModalError('رابط الصورة المخصص غير آمن. يُسمح فقط بروابط http/https أو مسارات نسبية صحيحة.');
        return;
      }
      safeCustom = checked;
    }
    const sanitizedShowcase: HeroShowcaseEntry = {
      ...editingShowcase,
      label: stripControlChars(editingShowcase.label).trim(),
      caption: stripControlChars(editingShowcase.caption).trim(),
      customImageUrl: safeCustom,
    };
    const nextShowcases = isNewShowcase
      ? [...cms.heroShowcases, sanitizedShowcase]
      : cms.heroShowcases.map((s) =>
          s.id === sanitizedShowcase.id ? sanitizedShowcase : s
        );
    await onSaveState(
      { ...cms, heroShowcases: nextShowcases },
      {
        action: isNewShowcase ? 'إضافة لوحة صدارة' : 'تحديث لوحة صدارة',
        section: 'الواجهة الرئيسية',
        details: sanitizedShowcase.label,
        kind: isNewShowcase ? 'create' : 'update',
      }
    );
    setModalError('');
    setEditingShowcase(null);
    setIsNewShowcase(false);
  };

  const handleDeleteShowcase = async (item: HeroShowcaseEntry) => {
    const nextShowcases = cms.heroShowcases.filter((s) => s.id !== item.id);
    setConfirmDeleteId(null);
    await onSaveState(
      { ...cms, heroShowcases: nextShowcases },
      {
        action: 'حذف لوحة من إطار الصدارة',
        section: 'الواجهة الرئيسية',
        details: item.label,
        kind: 'delete',
      }
    );
  };

  const handleSaveAppearance = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveState(
      { ...cms, settings: settingsDraft },
      {
        action: 'تحديث النصوص الرئيسية والمظهر',
        section: 'القوالب والثيمات',
        details: `تعديل بيانات الهوية والعناوين الرئيسية للموقع (${settingsDraft.siteBrandTitle})`,
        kind: 'update',
      }
    );
  };

  if (mode === 'appearance') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:p-6">
          <div>
            <h1 className="text-xl font-extrabold text-[#111827]">
              إدارة القوالب والنصوص الرئيسية والمظهر
            </h1>
            <p className="mt-1 text-xs text-[#6B7280]">
              تعديل النصوص الافتتاحية، اسم العلامة في الشريط العلوي والتذييل، دون
              تغيير هيكل التصميم الأمامي.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPurgeCache}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4A338] bg-[#FFFBEB] px-3.5 py-2 text-xs font-bold text-[#92400E] hover:bg-[#FEF3C7]"
            >
              <Zap className="h-3.5 w-3.5 text-[#D4A338]" />
              <span>تحديث الكاش (#{cms.settings.cacheVersion})</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSaveAppearance} className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:p-6 xl:col-span-8">
            <div className="flex items-center gap-2 border-b border-[#F3F4F6] pb-3">
              <Palette className="h-4 w-4 text-[#0A3634]" />
              <h2 className="text-sm font-bold text-[#111827]">
                نصوص الواجهة الرئيسية والشريط العلوي
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#374151]">
                  عنوان الموقع في الشريط العلوي
                </label>
                <input
                  type="text"
                  value={settingsDraft.siteBrandTitle}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      siteBrandTitle: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2.5 text-sm focus:border-[#0A3634] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#374151]">
                  الشريط التعريفي أعلى الواجهة (Hero Tagline)
                </label>
                <input
                  type="text"
                  value={settingsDraft.heroTopTagline}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      heroTopTagline: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2.5 text-sm focus:border-[#0A3634] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  العنوان الرئيسي — السطر الأول
                </label>
                <input
                  type="text"
                  value={settingsDraft.heroLine1}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, heroLine1: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2.5 text-sm focus:border-[#0A3634] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151]">
                  الاسم المميز باللون الذهبي
                </label>
                <input
                  type="text"
                  value={settingsDraft.heroNameGold}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      heroNameGold: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2.5 text-sm focus:border-[#0A3634] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#374151]">
                  تكملة الاسم (السطر الثاني)
                </label>
                <input
                  type="text"
                  value={settingsDraft.heroNameSuffix}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      heroNameSuffix: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2.5 text-sm focus:border-[#0A3634] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#374151]">
                  النص التعريفي الافتتاحي
                </label>
                <textarea
                  rows={3}
                  value={settingsDraft.heroLead}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, heroLead: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2.5 text-sm leading-relaxed focus:border-[#0A3634] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-[#F3F4F6] pt-4">
              <h3 className="mb-3 text-sm font-bold text-[#111827]">
                نصوص التذييل السفلي (Footer)
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    السطر الأول للتذييل
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.footerLine1}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        footerLine1: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3 py-2 text-sm focus:border-[#0A3634] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    الاسم الذهبي بالتذييل
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.footerNameGold}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        footerNameGold: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3 py-2 text-sm focus:border-[#0A3634] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    تكملة الاسم بالتذييل
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.footerNameSuffix}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        footerNameSuffix: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3 py-2 text-sm focus:border-[#0A3634] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[#374151]">
                    نبذة التذييل
                  </label>
                  <textarea
                    rows={2}
                    value={settingsDraft.footerDescription}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        footerDescription: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[#374151]">
                    سطر الحقوق والتوثيق
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.footerCopyright}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        footerCopyright: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] bg-[#F9FAFB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-[#F3F4F6] pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#D4A338] px-5 py-2.5 text-xs font-extrabold text-[#0A3634] transition-colors hover:bg-[#C6952B] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'جارٍ الحفظ...' : 'حفظ التغييرات ومزامنة الموقع'}</span>
              </button>
            </div>
          </div>

          {/* Right summary & Reset box */}
          <div className="space-y-5 xl:col-span-4">
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-[#111827]">
                معلومات الثيم والربط المباشر
              </h3>
              <dl className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-2">
                  <dt className="text-[#6B7280]">إصدار الكاش النشط</dt>
                  <dd className="font-bold text-[#0A3634] tabular-nums">
                    v{cms.settings.cacheVersion}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-2">
                  <dt className="text-[#6B7280]">الألوان المعتمدة للواجهة</dt>
                  <dd className="flex items-center gap-1.5">
                    <span
                      className="h-4 w-4 rounded border border-black/15 bg-[#0C1B2A]"
                      title="الأزرق الكحلي العميق"
                    />
                    <span
                      className="h-4 w-4 rounded border border-black/15 bg-[#C89B54]"
                      title="الذهبي التراثي"
                    />
                    <span
                      className="h-4 w-4 rounded border border-black/15 bg-[#EFE8DA]"
                      title="الورق الدافئ"
                    />
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#6B7280]">حالة المزامنة</dt>
                  <dd className="font-bold text-emerald-700">تحديث فوري مفعّل</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5">
              <h3 className="text-sm font-bold text-rose-900">
                استعادة النسخة الافتراضية
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-rose-800">
                في حال رغبت بإرجاع كافة النصوص والبيانات والقوائم إلى وضعها الأصلي
                الأولي، يمكنك تنفيذ إعادة الضبط.
              </p>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>إعادة ضبط البيانات الافتراضية</span>
                </button>
              ) : (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await onResetDefaults();
                      setConfirmReset(false);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-800"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>تأكيد الاستعادة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2 text-xs font-semibold text-[#374151]"
                  >
                    <span>إلغاء</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
    );
  }

  // MENUS MODE
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:p-6">
        <div>
          <h1 className="text-xl font-extrabold text-[#111827]">
            إدارة القوائم والروابط وعناصر الصدارة
          </h1>
          <p className="mt-1 text-xs text-[#6B7280]">
            التحكم في القائمة الأفقية العلوية، روابط التذييل، بوابة الوصول السريع،
            وشاشات الصدارة بالصفحة الرئيسية.
          </p>
        </div>

        {menuZone !== 'hero' && (
          <div className="flex flex-wrap items-center gap-2">
            {menuZone === 'portal' && missingDefaultPortals.length > 0 && (
              <button
                type="button"
                disabled={saving}
                onClick={handleRestoreDefaultPortals}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#0A3634]/20 bg-[#EDF5F3] px-3.5 py-2.5 text-xs font-extrabold text-[#0A3634] hover:bg-[#DFECE9] disabled:opacity-60"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>استعادة البطاقات الافتراضية ({missingDefaultPortals.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenNewMenu}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#D4A338] px-4 py-2.5 text-xs font-extrabold text-[#0A3634] hover:bg-[#C6952B]"
            >
              <Plus className="h-4 w-4" />
              <span>إضافة رابط جديد</span>
            </button>
          </div>
        )}
      </div>

      {/* Zone Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E5E7EB] bg-white p-2 shadow-xs">
        {(
          [
            { key: 'header', label: 'القائمة العلوية (الأفقية)' },
            { key: 'footer', label: 'روابط التذييل (العمودية)' },
            { key: 'portal', label: 'بطاقات الوصول السريع' },
            { key: 'hero', label: 'شاشات الصور وإضاءات الصدارة' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setMenuZone(tab.key)}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              menuZone === tab.key
                ? 'bg-[#0A3634] text-white'
                : 'text-[#4B5563] hover:bg-[#F3F4F6]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {menuZone === 'hero' ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Hero Showcases */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
              <h2 className="text-sm font-bold text-[#111827]">
                لوحات إطار الصدارة ({cms.heroShowcases.length})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setModalError('');
                  setIsNewShowcase(true);
                  setEditingShowcase({
                    id: `hs-${Date.now()}`,
                    label: '',
                    caption: '',
                    imageKey: 'scholarPortrait',
                    isPortrait: true,
                  });
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#0A3634] px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>إضافة لوحة</span>
              </button>
            </div>
            <ul className="mt-4 space-y-2.5">
              {cms.heroShowcases.map((sc) => (
                <li
                  key={sc.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#F3F4F6] bg-[#F9FAFB] p-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#111827]">
                      {sc.label}
                    </div>
                    <div className="truncate text-[11px] text-[#6B7280]">
                      {sc.caption}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setModalError('');
                        setIsNewShowcase(false);
                        setEditingShowcase(sc);
                      }}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#0A3634] hover:border-[#0A3634]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    {confirmDeleteId === sc.id ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteShowcase(sc)}
                        className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        تأكيد
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(sc.id)}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-rose-600 hover:border-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Hero Quotes */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
              <h2 className="text-sm font-bold text-[#111827]">
                الإضاءات الفكرية المتقلبة ({cms.heroQuotes.length})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setIsNewQuote(true);
                  setEditingQuote({
                    id: `hq-${Date.now()}`,
                    text: '',
                    source: '',
                  });
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#0A3634] px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>إضافة إضاءة</span>
              </button>
            </div>
            <ul className="mt-4 space-y-2.5">
              {cms.heroQuotes.map((qt) => (
                <li
                  key={qt.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#F3F4F6] bg-[#F9FAFB] p-3"
                >
                  <div className="min-w-0">
                    <div className="line-clamp-2 text-xs font-bold text-[#111827]">
                      {qt.text}
                    </div>
                    <div className="mt-1 text-[11px] text-[#6B7280]">
                      {qt.source}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewQuote(false);
                        setEditingQuote(qt);
                      }}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#0A3634] hover:border-[#0A3634]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    {confirmDeleteId === qt.id ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteQuote(qt)}
                        className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        تأكيد
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(qt.id)}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-rose-600 hover:border-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs">
          {menuZone === 'portal' && zoneMenus.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
              <p className="text-sm font-bold text-[#111827]">
                لا توجد بطاقات وصول سريع محفوظة حالياً في قاعدة البيانات.
              </p>
              <p className="max-w-md text-xs text-[#6B7280]">
                يمكنك استعادة بطاقات الوصول السريع السبع الافتراضية بنقرة واحدة دون التأثير على بقية أقسام الموقع.
              </p>
              <button
                type="button"
                disabled={saving}
                onClick={handleRestoreDefaultPortals}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#D4A338] px-5 py-2.5 text-xs font-extrabold text-[#0A3634] hover:bg-[#C6952B] disabled:opacity-60"
              >
                <RotateCcw className="h-4 w-4" />
                <span>استعادة بطاقات الوصول السريع الافتراضية (٧ بطاقات)</span>
              </button>
            </div>
          ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-[#6B7280]">
                  <th className="py-3 font-bold">العنوان الظاهر</th>
                  <th className="py-3 font-bold">الرابط / المسار</th>
                  {menuZone === 'portal' && <th className="py-3 font-bold">الوصف المختصر</th>}
                  <th className="py-3 text-left font-bold">الترتيب والإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {zoneMenus.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-[#F9FAFB]">
                    <td className="py-3.5 font-bold text-[#111827]">{item.label}</td>
                    <td className="py-3.5 font-mono text-[#4B5563]" dir="ltr">
                      {item.href}
                    </td>
                    {menuZone === 'portal' && (
                      <td className="py-3.5 text-[#6B7280]">{item.sub ?? '—'}</td>
                    )}
                    <td className="py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveMenu(item.id, -1)}
                          aria-label="تحريك للأعلى"
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#374151] disabled:opacity-40"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === zoneMenus.length - 1}
                          onClick={() => handleMoveMenu(item.id, 1)}
                          aria-label="تحريك للأسفل"
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#374151] disabled:opacity-40"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setModalError('');
                            setIsNewMenu(false);
                            setEditingMenu(item);
                          }}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#0A3634] hover:border-[#0A3634]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>

                        {confirmDeleteId === item.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDeleteMenu(item)}
                              className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white"
                            >
                              تأكيد الحذف
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="cursor-pointer rounded-lg border border-[#D1D5DB] bg-white px-2 py-1 text-[11px]"
                            >
                              إلغاء
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-rose-600 hover:border-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>
      )}

      {/* Modal: Edit/Add Menu */}
      {editingMenu && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setEditingMenu(null)}
        >
          <form
            onSubmit={handleSaveMenu}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
              <h3 className="text-base font-bold text-[#111827]">
                {isNewMenu ? 'إضافة عنصر قائمة جديد' : 'تعديل عنصر القائمة'}
              </h3>
              <button
                type="button"
                onClick={() => { setModalError(''); setEditingMenu(null); }}
                className="cursor-pointer text-[#6B7280]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {modalError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {modalError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#374151]">
                النص الظاهر للزائر
              </label>
              <input
                type="text"
                required
                value={editingMenu.label}
                onChange={(e) =>
                  setEditingMenu({ ...editingMenu, label: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151]">
                الرابط (مثال: #books أو رابط خارجي)
              </label>
              <input
                type="text"
                required
                dir="ltr"
                value={editingMenu.href}
                onChange={(e) =>
                  setEditingMenu({ ...editingMenu, href: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:outline-none"
              />
            </div>

            {editingMenu.placement === 'portal' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    النص الفرعي للبطاقة
                  </label>
                  <input
                    type="text"
                    value={editingMenu.sub ?? ''}
                    onChange={(e) =>
                      setEditingMenu({ ...editingMenu, sub: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151]">
                    الأيقونة
                  </label>
                  <select
                    value={editingMenu.iconKey ?? 'book'}
                    onChange={(e) =>
                      setEditingMenu({
                        ...editingMenu,
                        iconKey: e.target.value as NavMenuItem['iconKey'],
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:outline-none"
                  >
                    {PORTAL_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingMenu(null)}
                className="cursor-pointer rounded-xl border border-[#D1D5DB] px-4 py-2 text-xs font-semibold text-[#374151]"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#D4A338] px-4 py-2 text-xs font-extrabold text-[#0A3634]"
              >
                <Save className="h-3.5 w-3.5" />
                <span>حفظ</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Edit/Add Quote */}
      {editingQuote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setEditingQuote(null)}
        >
          <form
            onSubmit={handleSaveQuote}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
              <h3 className="text-base font-bold text-[#111827]">
                {isNewQuote ? 'إضافة إضاءة فكرية' : 'تعديل الإضاءة الفكرية'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingQuote(null)}
                className="cursor-pointer text-[#6B7280]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151]">
                نص الاقتباس
              </label>
              <textarea
                rows={3}
                required
                value={editingQuote.text}
                onChange={(e) =>
                  setEditingQuote({ ...editingQuote, text: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151]">
                المصدر
              </label>
              <input
                type="text"
                required
                value={editingQuote.source}
                onChange={(e) =>
                  setEditingQuote({ ...editingQuote, source: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingQuote(null)}
                className="cursor-pointer rounded-xl border border-[#D1D5DB] px-4 py-2 text-xs font-semibold text-[#374151]"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#D4A338] px-4 py-2 text-xs font-extrabold text-[#0A3634]"
              >
                <Save className="h-3.5 w-3.5" />
                <span>حفظ</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Edit/Add Hero Showcase */}
      {editingShowcase && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setEditingShowcase(null)}
        >
          <form
            onSubmit={handleSaveShowcase}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
              <h3 className="text-base font-bold text-[#111827]">
                {isNewShowcase ? 'إضافة لوحة صدارة' : 'تعديل لوحة الصدارة'}
              </h3>
              <button
                type="button"
                onClick={() => { setModalError(''); setEditingShowcase(null); }}
                className="cursor-pointer text-[#6B7280]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {modalError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {modalError}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#374151]">
                عنوان اللوحة
              </label>
              <input
                type="text"
                required
                value={editingShowcase.label}
                onChange={(e) =>
                  setEditingShowcase({ ...editingShowcase, label: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151]">
                الوصف
              </label>
              <input
                type="text"
                required
                value={editingShowcase.caption}
                onChange={(e) =>
                  setEditingShowcase({
                    ...editingShowcase,
                    caption: e.target.value,
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151]">
                صورة من الأرشيف
              </label>
              <select
                value={editingShowcase.imageKey}
                onChange={(e) =>
                  setEditingShowcase({
                    ...editingShowcase,
                    imageKey: e.target.value,
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:outline-none"
              >
                {IMAGE_ASSET_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151]">
                أو رابط صورة مخصص (اختياري)
              </label>
              <input
                type="url"
                dir="ltr"
                value={editingShowcase.customImageUrl ?? ''}
                onChange={(e) =>
                  setEditingShowcase({
                    ...editingShowcase,
                    customImageUrl: e.target.value,
                  })
                }
                placeholder="https://..."
                className="mt-1.5 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2 text-sm focus:border-[#0A3634] focus:outline-none"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#374151]">
              <input
                type="checkbox"
                checked={editingShowcase.isPortrait}
                onChange={(e) =>
                  setEditingShowcase({
                    ...editingShowcase,
                    isPortrait: e.target.checked,
                  })
                }
              />
              <span>تركيز الصورة على أعلى الإطار (بورتريه شخصي)</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingShowcase(null)}
                className="cursor-pointer rounded-xl border border-[#D1D5DB] px-4 py-2 text-xs font-semibold text-[#374151]"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#D4A338] px-4 py-2 text-xs font-extrabold text-[#0A3634]"
              >
                <Save className="h-3.5 w-3.5" />
                <span>حفظ</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
