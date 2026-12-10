'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { DEFAULT_CMS_STATE } from '@/lib/cms-defaults';
import {
  fetchCmsState,
  formatAuditTimestamp,
  purgeCmsCache,
  resetCmsDefaults,
  saveCmsState,
  subscribeCmsUpdates,
} from '@/lib/cms-client';
import type { AuditLogEntry, CmsState } from '@/lib/cms-types';
import AdminContentCrud, { type ContentSectionKey } from '@/components/admin/AdminContentCrud';
import AdminInquiriesAudit from '@/components/admin/AdminInquiriesAudit';
import AdminMenusAppearance from '@/components/admin/AdminMenusAppearance';
import AdminOverview from '@/components/admin/AdminOverview';
import AdminShell, { type AdminTabKey } from '@/components/admin/AdminShell';

export default function AdminDashboardPage() {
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

  const loadLatest = useCallback(async () => {
    const latest = await fetchCmsState();
    setCms(latest);
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchCmsState().then((latest) => {
      if (!cancelled) {
        setCms(latest);
        setLoading(false);
      }
    });
    const unsub = subscribeCmsUpdates(() => {
      void loadLatest();
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, [loadLatest]);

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
      setSaving(true);
      try {
        const logEntry: AuditLogEntry = {
          id: `aud-${Date.now()}`,
          action: audit.action,
          section: audit.section,
          details: audit.details,
          actor: 'المشرف العام',
          timestamp: formatAuditTimestamp(),
          kind: audit.kind,
        };

        const enriched: CmsState = {
          ...nextState,
          auditLogs: [logEntry, ...nextState.auditLogs].slice(0, 60),
        };

        const saved = await saveCmsState(enriched);
        setCms(saved);
        showToast(`${audit.action} — تم التحديث والمزامنة مع الواجهة بنجاح`);
      } finally {
        setSaving(false);
      }
    },
    [showToast]
  );

  const handlePurgeCache = useCallback(async () => {
    setPurgingCache(true);
    try {
      const updated = await purgeCmsCache();
      setCms(updated);
      showToast(
        `تم تفريغ الكاش وتحديث الموقع إلى الإصدار #${updated.settings.cacheVersion}`
      );
    } finally {
      setPurgingCache(false);
    }
  }, [showToast]);

  const handleResetDefaults = useCallback(async () => {
    setSaving(true);
    try {
      const updated = await resetCmsDefaults();
      setCms(updated);
      showToast('تمت استعادة البيانات الافتراضية لجميع أقسام الموقع');
    } finally {
      setSaving(false);
    }
  }, [showToast]);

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
    >
      {loading ? (
        <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white">
          <div className="flex items-center gap-3 text-sm font-bold text-[#0A3634]">
            <Loader2 className="h-5 w-5 animate-spin text-[#D4A338]" />
            <span>جارٍ تحميل بيانات الموقع وأقسام الإدارة...</span>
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
