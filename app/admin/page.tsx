'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { auth } from '@/lib/firebase';
import { DEFAULT_CMS_STATE, DEFAULT_PORTAL_MENUS } from '@/lib/cms-defaults';
import {
  broadcastCmsUpdate,
  formatAuditTimestamp,
  subscribeCmsUpdates,
} from '@/lib/cms-client';
import {
  clearAuditLogsInFirestore,
  createAuditLogInFirestore,
  deleteInquiryFromFirestore,
  fetchAdminDashboardData,
  saveSiteContentToFirestore,
  signInAdminWithGoogle,
  signOutAdmin,
  subscribeAdminInquiries,
  updateInquiryInFirestore,
  verifyAdminAccess,
} from '@/lib/cms-firestore';
import type {
  AuditLogEntry,
  CmsState,
  IncomingInquiryItem,
  QAEntryItem,
} from '@/lib/cms-types';
import AdminContentCrud, {
  type ContentSectionKey,
} from '@/components/admin/AdminContentCrud';
import AdminInquiriesAudit from '@/components/admin/AdminInquiriesAudit';
import AdminMenusAppearance from '@/components/admin/AdminMenusAppearance';
import AdminOverview from '@/components/admin/AdminOverview';
import AdminShell, { type AdminTabKey } from '@/components/admin/AdminShell';

export default function AdminDashboardPage() {
  const [authReady, setAuthReady] = useState(false);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authActionBusy, setAuthActionBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [cms, setCms] = useState<CmsState>(DEFAULT_CMS_STATE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [purgingCache, setPurgingCache] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTabKey>('overview');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  // Auth readiness gate before querying protected Firestore collections
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAdminUser(user);
      if (!user) {
        setIsAuthorized(false);
        setAuthReady(true);
        setLoading(false);
        return;
      }
      try {
        const ok = await verifyAdminAccess(user);
        setIsAuthorized(ok);
        if (!ok) {
          setLoading(false);
        }
      } catch {
        setIsAuthorized(false);
        setLoading(false);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  const loadLatest = useCallback(async () => {
    if (!authReady || !adminUser || !isAuthorized) return;
    const latest = await fetchAdminDashboardData(adminUser);
    setCms(latest);
    setLoading(false);
  }, [authReady, adminUser, isAuthorized]);

  useEffect(() => {
    if (!authReady || !adminUser || !isAuthorized) return;
    let cancelled = false;
    fetchAdminDashboardData(adminUser).then(async (latest) => {
      if (cancelled) return;
      const hasPortal = latest.menus.some((m) => m.placement === 'portal');
      const alreadyRecovered =
        typeof window !== 'undefined' &&
        window.localStorage.getItem('muhtadi_portal_restored_v1') === '1';
      if (!hasPortal && !alreadyRecovered) {
        const restoredState: CmsState = {
          ...latest,
          menus: [...latest.menus, ...DEFAULT_PORTAL_MENUS],
        };
        try {
          await saveSiteContentToFirestore(restoredState, adminUser);
          const logEntry = await createAuditLogInFirestore(
            {
              action: 'استعادة بطاقات الوصول السريع تلقائياً',
              section: 'إدارة القوائم',
              details: 'تم إرجاع بطاقات الوصول السريع الافتراضية (٧ بطاقات) تلقائياً.',
              actor: adminUser.displayName || 'المشرف العام',
              timestamp: formatAuditTimestamp(),
              kind: 'create',
            },
            adminUser
          );
          if (!cancelled) {
            setCms({
              ...restoredState,
              auditLogs: [logEntry, ...restoredState.auditLogs].slice(0, 60),
            });
            window.localStorage.setItem('muhtadi_portal_restored_v1', '1');
            broadcastCmsUpdate();
            showToast('تمت استعادة بطاقات الوصول السريع الافتراضية بنجاح');
          }
        } catch {
          if (!cancelled) setCms(latest);
        }
      } else {
        setCms(latest);
      }
      if (!cancelled) {
        setLoading(false);
      }
    });
    const unsubInquiries = subscribeAdminInquiries((inquiries) => {
      if (!cancelled) {
        setCms((prev) => ({ ...prev, inquiries }));
      }
    });
    const unsub = subscribeCmsUpdates(() => {
      void loadLatest();
    });
    return () => {
      cancelled = true;
      unsubInquiries();
      unsub();
    };
  }, [authReady, adminUser, isAuthorized, loadLatest, showToast]);

  // Automatic idle session protection (30 minutes inactivity sign-out)
  useEffect(() => {
    if (!adminUser || !isAuthorized) return;
    let timerId: number | undefined;
    const IDLE_MS = 30 * 60 * 1000;
    const resetTimer = () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        void signOutAdmin().finally(() => {
          setAdminUser(null);
          setIsAuthorized(false);
          setCms(DEFAULT_CMS_STATE);
          setAuthError('تم إنهاء الجلسة تلقائياً بعد فترة خمول لحماية لوحة الإدارة.');
        });
      }, IDLE_MS);
    };
    const events: (keyof WindowEventMap)[] = [
      'mousemove',
      'keydown',
      'click',
      'scroll',
      'touchstart',
    ];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();
    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [adminUser, isAuthorized]);

  const handleSaveWithAudit = useCallback(
    async (
      nextState: CmsState,
      audit: {
        action: string;
        section: string;
        details: string;
        kind: AuditLogEntry['kind'];
      }
    ) => {
      if (!adminUser) return;
      setSaving(true);
      try {
        await saveSiteContentToFirestore(nextState, adminUser);
        const actorLabel = adminUser.displayName || 'المشرف العام';
        const logEntry = await createAuditLogInFirestore(
          {
            action: audit.action,
            section: audit.section,
            details: audit.details,
            actor: actorLabel,
            timestamp: formatAuditTimestamp(),
            kind: audit.kind,
          },
          adminUser
        );

        const enriched: CmsState = {
          ...nextState,
          auditLogs: [logEntry, ...nextState.auditLogs].slice(0, 60),
        };
        setCms(enriched);
        broadcastCmsUpdate();
        showToast(`${audit.action} — تم الحفظ في السحابة والمزامنة مع الواجهة`);
      } finally {
        setSaving(false);
      }
    },
    [adminUser, showToast]
  );

  const handlePurgeCache = useCallback(async () => {
    if (!adminUser) return;
    setPurgingCache(true);
    try {
      const nextVersion = cms.settings.cacheVersion + 1;
      const nextState: CmsState = {
        ...cms,
        settings: {
          ...cms.settings,
          cacheVersion: nextVersion,
          lastCachePurgeAt: new Date().toISOString(),
        },
      };
      await saveSiteContentToFirestore(nextState, adminUser);
      const actorLabel = adminUser.displayName || 'المشرف العام';
      const logEntry = await createAuditLogInFirestore(
        {
          action: 'تفريغ الكاش وتحديث الموقع',
          section: 'الكاش والأداء',
          details: `تحديث نسخة البيانات إلى الإصدار #${nextVersion} وإرسال إشعار مزامنة للواجهة الأمامية.`,
          actor: actorLabel,
          timestamp: formatAuditTimestamp(),
          kind: 'cache',
        },
        adminUser
      );
      setCms({
        ...nextState,
        auditLogs: [logEntry, ...cms.auditLogs].slice(0, 60),
      });
      broadcastCmsUpdate();
      showToast(`تم تفريغ الكاش وتحديث الموقع إلى الإصدار #${nextVersion}`);
    } finally {
      setPurgingCache(false);
    }
  }, [adminUser, cms, showToast]);

  const handleResetDefaults = useCallback(async () => {
    if (!adminUser) return;
    setSaving(true);
    try {
      const resetState: CmsState = {
        ...DEFAULT_CMS_STATE,
        inquiries: cms.inquiries,
        auditLogs: cms.auditLogs,
      };
      await saveSiteContentToFirestore(resetState, adminUser);
      const actorLabel = adminUser.displayName || 'المشرف العام';
      const logEntry = await createAuditLogInFirestore(
        {
          action: 'استعادة البيانات الافتراضية',
          section: 'النظام العام',
          details: 'تمت إعادة ضبط جميع الأقسام إلى النسخة الأصلية للموقع.',
          actor: actorLabel,
          timestamp: formatAuditTimestamp(),
          kind: 'update',
        },
        adminUser
      );
      setCms({
        ...resetState,
        auditLogs: [logEntry, ...cms.auditLogs].slice(0, 60),
      });
      broadcastCmsUpdate();
      showToast('تمت استعادة البيانات الافتراضية لجميع أقسام الموقع');
    } finally {
      setSaving(false);
    }
  }, [adminUser, cms.auditLogs, cms.inquiries, showToast]);

  const handleReviewInquiry = useCallback(
    async (inq: IncomingInquiryItem, reply: string) => {
      if (!adminUser) return;
      setSaving(true);
      try {
        await updateInquiryInFirestore(inq.id, 'تمت المراجعة', reply);
        const actorLabel = adminUser.displayName || 'المشرف العام';
        const logEntry = await createAuditLogInFirestore(
          {
            action: 'مراجعة استفسار زائر',
            section: 'الاستفسارات الواردة',
            details: `تمت مراجعة سؤال «${inq.senderName}»`,
            actor: actorLabel,
            timestamp: formatAuditTimestamp(),
            kind: 'inquiry',
          },
          adminUser
        );
        setCms((prev) => ({
          ...prev,
          inquiries: prev.inquiries.map((item) =>
            item.id === inq.id
              ? { ...item, status: 'تمت المراجعة', adminReply: reply }
              : item
          ),
          auditLogs: [logEntry, ...prev.auditLogs].slice(0, 60),
        }));
        showToast('تمت مراجعة الاستفسار وحفظ الملاحظة');
      } finally {
        setSaving(false);
      }
    },
    [adminUser, showToast]
  );

  const handlePublishInquiry = useCallback(
    async (inq: IncomingInquiryItem, answer: string, reference: string) => {
      if (!adminUser) return;
      setSaving(true);
      try {
        const cleanAnswer = answer.trim().slice(0, 4000);
        const newQA: QAEntryItem = {
          id: `qa-${Date.now()}`,
          question: inq.question,
          category: inq.category,
          answer: cleanAnswer,
          reference: reference.trim().slice(0, 240),
        };
        const nextState: CmsState = {
          ...cms,
          qaItems: [newQA, ...cms.qaItems].slice(0, 100),
          inquiries: cms.inquiries.map((item) =>
            item.id === inq.id
              ? { ...item, status: 'منشور', adminReply: cleanAnswer }
              : item
          ),
        };
        await saveSiteContentToFirestore(nextState, adminUser);
        await updateInquiryInFirestore(inq.id, 'منشور', cleanAnswer);
        const actorLabel = adminUser.displayName || 'المشرف العام';
        const logEntry = await createAuditLogInFirestore(
          {
            action: 'اعتماد ونشر استفسار في الأسئلة والأجوبة',
            section: 'الأسئلة والفتاوى',
            details: `نُشر سؤال «${inq.senderName}» مباشرة في الواجهة`,
            actor: actorLabel,
            timestamp: formatAuditTimestamp(),
            kind: 'create',
          },
          adminUser
        );
        setCms({
          ...nextState,
          auditLogs: [logEntry, ...cms.auditLogs].slice(0, 60),
        });
        broadcastCmsUpdate();
        showToast('تم اعتماد الإجابة ونشرها مباشرة في قسم السؤال والجواب');
      } finally {
        setSaving(false);
      }
    },
    [adminUser, cms, showToast]
  );

  const handleDeleteInquiry = useCallback(
    async (inq: IncomingInquiryItem) => {
      if (!adminUser) return;
      setSaving(true);
      try {
        await deleteInquiryFromFirestore(inq.id);
        const actorLabel = adminUser.displayName || 'المشرف العام';
        const logEntry = await createAuditLogInFirestore(
          {
            action: 'حذف استفسار وارد',
            section: 'الاستفسارات الواردة',
            details: `حذف رسالة من «${inq.senderName}»`,
            actor: actorLabel,
            timestamp: formatAuditTimestamp(),
            kind: 'delete',
          },
          adminUser
        );
        setCms((prev) => ({
          ...prev,
          inquiries: prev.inquiries.filter((i) => i.id !== inq.id),
          auditLogs: [logEntry, ...prev.auditLogs].slice(0, 60),
        }));
        showToast('تم حذف الاستفسار من السجل السحابي');
      } finally {
        setSaving(false);
      }
    },
    [adminUser, showToast]
  );

  const handleClearAuditLogs = useCallback(async () => {
    if (!adminUser) return;
    setSaving(true);
    try {
      await clearAuditLogsInFirestore(cms.auditLogs.map((l) => l.id));
      const actorLabel = adminUser.displayName || 'المشرف العام';
      const logEntry = await createAuditLogInFirestore(
        {
          action: 'تصفية سجل النشاطات القديم',
          section: 'سجل النشاطات',
          details: 'تمت أرشفة وتنظيف السجلات السابقة.',
          actor: actorLabel,
          timestamp: formatAuditTimestamp(),
          kind: 'update',
        },
        adminUser
      );
      setCms((prev) => ({
        ...prev,
        auditLogs: [logEntry],
      }));
      showToast('تم تنظيف سجل النشاطات السابق');
    } finally {
      setSaving(false);
    }
  }, [adminUser, cms.auditLogs, showToast]);

  const handleQuickSignIn = async () => {
    setAuthError('');
    setAuthActionBusy(true);
    try {
      const user = await signInAdminWithGoogle();
      const ok = await verifyAdminAccess(user);
      setIsAuthorized(ok);
      if (!ok) {
        setAuthError(
          'هذا الحساب غير مصرح له بالدخول إلى لوحة الإدارة. يرجى استخدام حساب المشرف المعتمد.'
        );
      }
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code ?? '')
          : '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        if (code === 'auth/unauthorized-domain') {
          setAuthError(
            `النطاق (${host}) غير مضاف ضمن Authorized Domains في Firebase Authentication.`
          );
        } else if (code === 'auth/popup-blocked') {
          setAuthError('المتصفح حظر النافذة المنبثقة لتسجيل الدخول.');
        } else {
          setAuthError(`تعذر إتمام تسجيل الدخول عبر Google (${code || 'خطأ غير معروف'}).`);
        }
      }
    } finally {
      setAuthActionBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAdmin();
    setAdminUser(null);
    setIsAuthorized(false);
    setCms(DEFAULT_CMS_STATE);
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F6F8] p-6">
        <div className="flex items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-white px-6 py-4 text-sm font-bold text-[#0A3634] shadow-xs">
          <Loader2 className="h-5 w-5 animate-spin text-[#D4A338]" />
          <span>جارٍ التحقق من صلاحيات المشرف...</span>
        </div>
      </div>
    );
  }

  if (!adminUser || !isAuthorized) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F6F8] p-4">
        <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
          <div className="bg-[#0A3634] p-6 text-white">
            <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1 text-xs font-bold text-[#D4A338]">
              <ShieldCheck className="h-4 w-4" />
              <span>لوحة محمية بالصلاحيات</span>
            </div>
            <h1 className="mt-3 text-xl font-extrabold">
              يلزم تسجيل دخول المشرف للمتابعة
            </h1>
            <p className="mt-1 text-xs text-[#CFE0DF]">
              هذه اللوحة مرتبطة بقاعدة بيانات Cloud Firestore ولا تُفتح إلا للمشرفين
              المعتمدين.
            </p>
          </div>

          <div className="space-y-4 p-6">
            {adminUser && !isAuthorized && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900">
                <div className="flex items-center gap-2 font-bold">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                  <span>الحساب غير مصرح له بالإدارة</span>
                </div>
                <p className="mt-1">
                  الحساب المسجل حالياً لا يملك صلاحية الإشراف. يرجى تسجيل الخروج
                  والدخول بحساب المشرف المعتمد.
                </p>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-[11px] font-bold text-rose-800 hover:bg-rose-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>تسجيل الخروج</span>
                </button>
              </div>
            )}

            {authError && (
              <p className="rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-900">
                {authError}
              </p>
            )}

            <button
              type="button"
              disabled={authActionBusy}
              onClick={handleQuickSignIn}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D4A338] px-4 py-3 text-sm font-extrabold text-[#0A3634] hover:bg-[#C6952B] disabled:opacity-60"
            >
              {authActionBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              <span>تسجيل الدخول عبر حساب Google</span>
            </button>

            <div className="flex items-center justify-between pt-2 text-xs">
              <Link
                href="/admin/login"
                className="font-semibold text-[#0A3634] hover:underline"
              >
                صفحة تسجيل الدخول المخصصة
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-1 font-semibold text-[#6B7280] hover:text-[#0A3634]"
              >
                <span>العودة للموقع</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const unreadInquiriesCount = cms.inquiries.filter(
    (inq) => inq.status === 'جديد'
  ).length;

  const isContentSection = (tab: AdminTabKey): tab is ContentSectionKey =>
    ['bio', 'audio', 'videos', 'sermons', 'books', 'gallery', 'qa'].includes(
      tab
    );

  return (
    <AdminShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      siteBrandTitle={cms.settings.siteBrandTitle}
      unreadInquiriesCount={unreadInquiriesCount}
      purgingCache={purgingCache}
      onPurgeCache={handlePurgeCache}
      adminDisplayName={adminUser.displayName || 'المشرف المعتمد'}
      onSignOut={handleSignOut}
    >
      {loading ? (
        <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white">
          <div className="flex items-center gap-3 text-sm font-bold text-[#0A3634]">
            <Loader2 className="h-5 w-5 animate-spin text-[#D4A338]" />
            <span>جارٍ تحميل بيانات الموقع من Cloud Firestore...</span>
          </div>
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <AdminOverview
              cms={cms}
              purgingCache={purgingCache}
              onPurgeCache={handlePurgeCache}
              onNavigateTab={setActiveTab}
            />
          )}

          {(activeTab === 'menus' || activeTab === 'appearance') && (
            <AdminMenusAppearance
              mode={activeTab}
              cms={cms}
              saving={saving}
              onSaveState={handleSaveWithAudit}
              onPurgeCache={handlePurgeCache}
              onResetDefaults={handleResetDefaults}
            />
          )}

          {isContentSection(activeTab) && (
            <AdminContentCrud
              section={activeTab}
              cms={cms}
              saving={saving}
              onSaveState={handleSaveWithAudit}
            />
          )}

          {(activeTab === 'inquiries' || activeTab === 'audit') && (
            <AdminInquiriesAudit
              mode={activeTab}
              cms={cms}
              saving={saving}
              onSaveState={handleSaveWithAudit}
              onReviewInquiry={handleReviewInquiry}
              onPublishInquiry={handlePublishInquiry}
              onDeleteInquiry={handleDeleteInquiry}
              onClearAuditLogs={handleClearAuditLogs}
            />
          )}
        </>
      )}

      {/* Non-blocking Floating Status Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 left-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border border-[#D4A338]/50 bg-[#0A3634] px-4 py-3 text-xs font-bold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D4A338]" />
          <span>{toastMsg}</span>
        </div>
      )}
    </AdminShell>
  );
}
