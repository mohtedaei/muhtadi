import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, db, googleProvider, testFirestoreConnection } from './firebase';
import { handleFirestoreError, OperationType } from './firestore-errors';
import { DEFAULT_CMS_STATE } from './cms-defaults';
import {
  safeJsonParse,
  sanitizeHref,
  sanitizeImageSrc,
  sanitizeStreamCode,
  stripControlChars,
  stripDangerousKeys,
} from './url-safety';
import type {
  AuditLogEntry,
  CmsState,
  IncomingInquiryItem,
} from './cms-types';

const SITE_CONTENT_COLLECTION = 'site_content';
const SITE_CONTENT_DOC_ID = 'main';
const INQUIRIES_COLLECTION = 'inquiries';
const AUDIT_LOGS_COLLECTION = 'audit_logs';
const ADMINS_COLLECTION = 'admins';
const SNAPSHOT_KEY = 'muhtadi_cms_snapshot_v1';

export interface AuthorizedAdminRecord {
  uid: string;
  email: string;
  role: 'admin';
  addedBy: string;
}

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(SNAPSHOT_KEY);
    } catch {
      // Ignore storage cleanup errors
    }
  }
  await signOut(auth);
}

const ALLOWED_INQUIRY_CATEGORIES = new Set([
  'الشباب والأسرة',
  'الأخلاق والآداب',
  'العقيدة والفكر',
  'المنبر والشعائر',
]);

export async function verifyAdminAccess(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  const adminPath = `${ADMINS_COLLECTION}/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, ADMINS_COLLECTION, user.uid));
    if (snap.exists()) return true;
  } catch (error) {
    if (
      !(
        error instanceof Error &&
        error.message.toLowerCase().includes('permission')
      )
    ) {
      handleFirestoreError(error, OperationType.GET, adminPath);
    }
  }

  // Server-enforced admin verification probe (avoids exposing admin emails in client bundles)
  try {
    await getDocs(query(collection(db, AUDIT_LOGS_COLLECTION), limit(1)));
    return true;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.toLowerCase().includes('permission')
    ) {
      return false;
    }
    handleFirestoreError(error, OperationType.LIST, AUDIT_LOGS_COLLECTION);
  }
}

function sanitizeSettingsPayload(
  rawSettings: CmsState['settings'] | undefined
): CmsState['settings'] {
  const def = DEFAULT_CMS_STATE.settings;
  const s = rawSettings ?? def;
  const cacheVersion = Number(s.cacheVersion);
  return {
    siteBrandTitle:
      stripControlChars(s.siteBrandTitle || def.siteBrandTitle)
        .trim()
        .slice(0, 200) || def.siteBrandTitle,
    heroTopTagline: stripControlChars(
      s.heroTopTagline ?? def.heroTopTagline
    ).slice(0, 250),
    heroLine1: stripControlChars(s.heroLine1 ?? def.heroLine1).slice(0, 160),
    heroNameGold: stripControlChars(s.heroNameGold ?? def.heroNameGold).slice(
      0,
      160
    ),
    heroNameSuffix: stripControlChars(
      s.heroNameSuffix ?? def.heroNameSuffix
    ).slice(0, 160),
    heroLead: stripControlChars(s.heroLead ?? def.heroLead).slice(0, 2000),
    footerLine1: stripControlChars(s.footerLine1 ?? def.footerLine1).slice(
      0,
      160
    ),
    footerNameGold: stripControlChars(
      s.footerNameGold ?? def.footerNameGold
    ).slice(0, 160),
    footerNameSuffix: stripControlChars(
      s.footerNameSuffix ?? def.footerNameSuffix
    ).slice(0, 160),
    footerDescription: stripControlChars(
      s.footerDescription ?? def.footerDescription
    ).slice(0, 1000),
    footerCopyright: stripControlChars(
      s.footerCopyright ?? def.footerCopyright
    ).slice(0, 300),
    primaryColor: stripControlChars(s.primaryColor ?? def.primaryColor).slice(
      0,
      40
    ),
    accentGoldColor: stripControlChars(
      s.accentGoldColor ?? def.accentGoldColor
    ).slice(0, 40),
    cacheVersion: Number.isFinite(cacheVersion)
      ? Math.max(1, Math.min(1_000_000, Math.round(cacheVersion)))
      : 1,
    lastCachePurgeAt: stripControlChars(
      s.lastCachePurgeAt ?? def.lastCachePurgeAt
    ).slice(0, 100),
  };
}

function sanitizeCmsPayload<T extends ReturnType<typeof rawExtractPublicSitePayload>>(
  payload: T
): T {
  const clean = stripDangerousKeys(payload);
  return {
    ...clean,
    settings: sanitizeSettingsPayload(clean.settings),
    menus: Array.isArray(clean.menus)
      ? clean.menus.map((m) => ({
          ...m,
          href: sanitizeHref(m.href, '#'),
        }))
      : DEFAULT_CMS_STATE.menus,
    heroShowcases: Array.isArray(clean.heroShowcases)
      ? clean.heroShowcases.map((s) => ({
          ...s,
          customImageUrl: s.customImageUrl
            ? sanitizeImageSrc(s.customImageUrl, '')
            : undefined,
        }))
      : DEFAULT_CMS_STATE.heroShowcases,
    bioStations: Array.isArray(clean.bioStations)
      ? clean.bioStations.map((st) => ({
          ...st,
          customImageUrl: st.customImageUrl
            ? sanitizeImageSrc(st.customImageUrl, '')
            : undefined,
        }))
      : DEFAULT_CMS_STATE.bioStations,
    audioLectures: Array.isArray(clean.audioLectures)
      ? clean.audioLectures.map((a) => ({
          ...a,
          streamCode: sanitizeStreamCode(a.streamCode) || 'Kb52b',
          streamUrl: sanitizeHref(a.streamUrl, ''),
          shiaVoiceUrl: sanitizeHref(a.shiaVoiceUrl, 'https://shiavoice.com'),
        }))
      : DEFAULT_CMS_STATE.audioLectures,
    youtubeVideos: Array.isArray(clean.youtubeVideos)
      ? clean.youtubeVideos.map((v) => ({
          ...v,
          youtubeSearchUrl: sanitizeHref(v.youtubeSearchUrl, 'https://www.youtube.com'),
          customImageUrl: v.customImageUrl
            ? sanitizeImageSrc(v.customImageUrl, '')
            : undefined,
        }))
      : DEFAULT_CMS_STATE.youtubeVideos,
    books: Array.isArray(clean.books)
      ? clean.books.map((b) => ({
          ...b,
          searchUrl: sanitizeHref(b.searchUrl, 'https://www.google.com'),
          coverImageUrl: b.coverImageUrl
            ? sanitizeImageSrc(b.coverImageUrl, '')
            : undefined,
        }))
      : DEFAULT_CMS_STATE.books,
    gallery: Array.isArray(clean.gallery)
      ? clean.gallery.map((g) => ({
          ...g,
          customImageUrl: g.customImageUrl
            ? sanitizeImageSrc(g.customImageUrl, '')
            : undefined,
        }))
      : DEFAULT_CMS_STATE.gallery,
  };
}

function rawExtractPublicSitePayload(cms: CmsState) {
  return {
    settings: cms.settings,
    menus: cms.menus,
    heroShowcases: cms.heroShowcases,
    heroQuotes: cms.heroQuotes,
    bioStages: cms.bioStages,
    bioStations: cms.bioStations,
    mentors: cms.mentors,
    institutions: cms.institutions,
    agencies: cms.agencies ?? DEFAULT_CMS_STATE.agencies,
    audioLectures: cms.audioLectures,
    youtubeVideos: cms.youtubeVideos,
    fridaySermons: cms.fridaySermons,
    books: cms.books,
    gallery: cms.gallery,
    qaItems: cms.qaItems,
  };
}

export function extractPublicSitePayload(cms: CmsState) {
  return sanitizeCmsPayload(rawExtractPublicSitePayload(cms));
}

function mergePublicDataIntoCms(
  raw: Record<string, unknown>,
  prevInquiries: IncomingInquiryItem[] = [],
  prevAuditLogs: AuditLogEntry[] = []
): CmsState {
  const partial = stripDangerousKeys(raw) as Partial<CmsState>;
  const combined: CmsState = {
    ...DEFAULT_CMS_STATE,
    ...partial,
    agencies: Array.isArray(partial.agencies)
      ? partial.agencies
      : DEFAULT_CMS_STATE.agencies,
    settings: {
      ...DEFAULT_CMS_STATE.settings,
      ...(partial.settings ?? {}),
    },
    inquiries: prevInquiries,
    auditLogs: prevAuditLogs,
  };
  return {
    ...combined,
    ...sanitizeCmsPayload(rawExtractPublicSitePayload(combined)),
  };
}

export async function fetchPublicSiteContent(): Promise<CmsState> {
  await testFirestoreConnection();
  try {
    const snap = await getDoc(doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC_ID));
    if (snap.exists()) {
      const merged = mergePublicDataIntoCms(snap.data());
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(
            SNAPSHOT_KEY,
            JSON.stringify(extractPublicSitePayload(merged))
          );
        } catch {
          // Ignore storage quota issues
        }
      }
      return merged;
    }
  } catch (error) {
    console.warn('Firestore public read fallback:', error instanceof Error ? error.message : 'unavailable');
  }

  if (typeof window !== 'undefined') {
    try {
      const cached = window.localStorage.getItem(SNAPSHOT_KEY);
      if (cached) {
        const parsed = safeJsonParse<Record<string, unknown> | null>(cached, null);
        if (parsed) {
          return mergePublicDataIntoCms(parsed);
        }
      }
    } catch {
      // Ignore parse issues
    }
  }
  return DEFAULT_CMS_STATE;
}

export function subscribePublicSiteContent(
  onData: (cms: CmsState) => void
): () => void {
  void testFirestoreConnection();
  const ref = doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC_ID);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      const merged = mergePublicDataIntoCms(snap.data());
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(
            SNAPSHOT_KEY,
            JSON.stringify(extractPublicSitePayload(merged))
          );
        } catch {
          // Ignore
        }
      }
      onData(merged);
    },
    () => {
      // Keep cached fallback on transient listener warning
    }
  );
}

export async function submitVisitorInquiryToFirestore(
  inquiry: Omit<IncomingInquiryItem, 'status'>
): Promise<void> {
  const safeId = inquiry.id.replace(/[^a-zA-Z0-9_-]/g, '') || `uq-${Date.now()}`;
  const path = `${INQUIRIES_COLLECTION}/${safeId}`;
  const safeSender =
    stripControlChars(inquiry.senderName).trim().slice(0, 120) || 'سائل كريم';
  const safeQuestion = stripControlChars(inquiry.question).trim().slice(0, 2000);
  const safeCategory = ALLOWED_INQUIRY_CATEGORIES.has(inquiry.category)
    ? inquiry.category
    : 'الشباب والأسرة';
  const safeSubmittedAt = stripControlChars(inquiry.submittedAt).trim().slice(0, 100);

  if (safeQuestion.length < 10) {
    throw new Error('Question is shorter than the minimum length.');
  }

  try {
    await setDoc(doc(db, INQUIRIES_COLLECTION, safeId), {
      id: safeId,
      senderName: safeSender,
      category: safeCategory,
      question: safeQuestion,
      submittedAt: safeSubmittedAt,
      status: 'جديد',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveSiteContentToFirestore(
  cms: CmsState,
  user: User
): Promise<void> {
  const path = `${SITE_CONTENT_COLLECTION}/${SITE_CONTENT_DOC_ID}`;
  try {
    const publicPayload = extractPublicSitePayload(cms);
    await setDoc(doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC_ID), {
      ...publicPayload,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(publicPayload));
      } catch {
        // Ignore
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createAuditLogInFirestore(
  entry: Omit<AuditLogEntry, 'id'>,
  user: User
): Promise<AuditLogEntry> {
  const id = `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const path = `${AUDIT_LOGS_COLLECTION}/${id}`;
  const record: AuditLogEntry = {
    id,
    ...entry,
  };
  try {
    await setDoc(doc(db, AUDIT_LOGS_COLLECTION, id), {
      ...record,
      actorUid: user.uid,
      createdAt: serverTimestamp(),
    });
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAdminDashboardData(user: User): Promise<CmsState> {
  await testFirestoreConnection();

  const sitePath = `${SITE_CONTENT_COLLECTION}/${SITE_CONTENT_DOC_ID}`;
  let publicState = DEFAULT_CMS_STATE;
  try {
    const siteSnap = await getDoc(doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC_ID));
    if (siteSnap.exists()) {
      publicState = mergePublicDataIntoCms(siteSnap.data());
    } else {
      // Initial authenticated admin bootstrap write if site_content/main does not exist yet
      await saveSiteContentToFirestore(DEFAULT_CMS_STATE, user);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, sitePath);
  }

  let inquiries: IncomingInquiryItem[] = [];
  try {
    const inqQuery = query(
      collection(db, INQUIRIES_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const inqSnap = await getDocs(inqQuery);
    inquiries = inqSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id ?? d.id),
        senderName: String(data.senderName ?? 'سائل كريم'),
        category: (data.category as IncomingInquiryItem['category']) ?? 'الشباب والأسرة',
        question: String(data.question ?? ''),
        submittedAt: String(data.submittedAt ?? ''),
        status: (data.status as IncomingInquiryItem['status']) ?? 'جديد',
        adminReply: data.adminReply ? String(data.adminReply) : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, INQUIRIES_COLLECTION);
  }

  let auditLogs: AuditLogEntry[] = [];
  try {
    const audQuery = query(
      collection(db, AUDIT_LOGS_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(60)
    );
    const audSnap = await getDocs(audQuery);
    auditLogs = audSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id ?? d.id),
        action: String(data.action ?? ''),
        section: String(data.section ?? ''),
        details: String(data.details ?? ''),
        actor: String(data.actor ?? 'المشرف العام'),
        timestamp: String(data.timestamp ?? ''),
        kind: (data.kind as AuditLogEntry['kind']) ?? 'update',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, AUDIT_LOGS_COLLECTION);
  }

  const combined: CmsState = {
    ...publicState,
    inquiries,
    auditLogs,
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        SNAPSHOT_KEY,
        JSON.stringify(extractPublicSitePayload(publicState))
      );
    } catch {
      // Ignore
    }
  }
  return combined;
}

export function subscribeAdminInquiries(
  onData: (inquiries: IncomingInquiryItem[]) => void
): () => void {
  const inqQuery = query(
    collection(db, INQUIRIES_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(
    inqQuery,
    (snap) => {
      const inquiries: IncomingInquiryItem[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id ?? d.id),
          senderName: String(data.senderName ?? 'سائل كريم'),
          category:
            (data.category as IncomingInquiryItem['category']) ??
            'الشباب والأسرة',
          question: String(data.question ?? ''),
          submittedAt: String(data.submittedAt ?? ''),
          status: (data.status as IncomingInquiryItem['status']) ?? 'جديد',
          adminReply: data.adminReply ? String(data.adminReply) : undefined,
        };
      });
      onData(inquiries);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, INQUIRIES_COLLECTION);
    }
  );
}

export async function updateInquiryInFirestore(
  inquiryId: string,
  status: IncomingInquiryItem['status'],
  adminReply: string
): Promise<void> {
  const path = `${INQUIRIES_COLLECTION}/${inquiryId}`;
  const cleanReply = stripControlChars(adminReply).trim().slice(0, 4000);
  try {
    await updateDoc(doc(db, INQUIRIES_COLLECTION, inquiryId), {
      status,
      adminReply: cleanReply,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryFromFirestore(inquiryId: string): Promise<void> {
  const path = `${INQUIRIES_COLLECTION}/${inquiryId}`;
  try {
    await deleteDoc(doc(db, INQUIRIES_COLLECTION, inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearAuditLogsInFirestore(logIds: string[]): Promise<void> {
  if (logIds.length === 0) return;
  try {
    const batch = writeBatch(db);
    logIds.slice(0, 100).forEach((id) => {
      batch.delete(doc(db, AUDIT_LOGS_COLLECTION, id));
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, AUDIT_LOGS_COLLECTION);
  }
}

export async function fetchAuthorizedAdmins(): Promise<AuthorizedAdminRecord[]> {
  try {
    const q = query(collection(db, ADMINS_COLLECTION), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid ?? d.id),
        email: String(data.email ?? ''),
        role: 'admin',
        addedBy: String(data.addedBy ?? ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ADMINS_COLLECTION);
  }
}

export async function addAuthorizedAdmin(
  uid: string,
  email: string,
  addedByUid: string
): Promise<void> {
  const safeUid = uid.trim();
  const path = `${ADMINS_COLLECTION}/${safeUid}`;
  try {
    await setDoc(doc(db, ADMINS_COLLECTION, safeUid), {
      uid: safeUid,
      email: email.trim().toLowerCase(),
      role: 'admin',
      addedBy: addedByUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAuthorizedAdmin(uid: string): Promise<void> {
  const path = `${ADMINS_COLLECTION}/${uid}`;
  try {
    await deleteDoc(doc(db, ADMINS_COLLECTION, uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
