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
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  testFirestoreConnection,
} from './firebase';
import { handleFirestoreError, OperationType } from './firestore-errors';
import { DEFAULT_CMS_STATE } from './cms-defaults';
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
  await signOut(auth);
}

export async function verifyAdminAccess(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) {
    return true;
  }
  const path = `${ADMINS_COLLECTION}/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, ADMINS_COLLECTION, user.uid));
    return snap.exists();
  } catch (error) {
    // Permission denied means user is not an authorized admin
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      return false;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function extractPublicSitePayload(cms: CmsState) {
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

function mergePublicDataIntoCms(
  raw: Record<string, unknown>,
  prevInquiries: IncomingInquiryItem[] = [],
  prevAuditLogs: AuditLogEntry[] = []
): CmsState {
  const partial = raw as Partial<CmsState>;
  return {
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
}

export async function fetchPublicSiteContent(): Promise<CmsState> {
  await testFirestoreConnection();
  const path = `${SITE_CONTENT_COLLECTION}/${SITE_CONTENT_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC_ID));
    if (snap.exists()) {
      const merged = mergePublicDataIntoCms(snap.data());
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(merged));
        } catch {
          // Ignore storage quota issues
        }
      }
      return merged;
    }
  } catch (error) {
    console.warn('Firestore public read fallback:', error);
  }

  if (typeof window !== 'undefined') {
    try {
      const cached = window.localStorage.getItem(SNAPSHOT_KEY);
      if (cached) {
        return JSON.parse(cached) as CmsState;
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
          window.localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(merged));
        } catch {
          // Ignore
        }
      }
      onData(merged);
    },
    (error) => {
      console.warn('Firestore live listener warning:', error);
    }
  );
}

export async function submitVisitorInquiryToFirestore(
  inquiry: Omit<IncomingInquiryItem, 'status'>
): Promise<void> {
  const safeId = inquiry.id.replace(/[^a-zA-Z0-9_-]/g, '') || `uq-${Date.now()}`;
  const path = `${INQUIRIES_COLLECTION}/${safeId}`;
  try {
    await setDoc(doc(db, INQUIRIES_COLLECTION, safeId), {
      id: safeId,
      senderName: inquiry.senderName.trim().slice(0, 120) || 'سائل كريم',
      category: inquiry.category,
      question: inquiry.question.trim().slice(0, 2000),
      submittedAt: inquiry.submittedAt.slice(0, 100),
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
    await setDoc(doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC_ID), {
      ...extractPublicSitePayload(cms),
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(cms));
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
      window.localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(combined));
    } catch {
      // Ignore
    }
  }
  return combined;
}

export async function updateInquiryInFirestore(
  inquiryId: string,
  status: IncomingInquiryItem['status'],
  adminReply: string
): Promise<void> {
  const path = `${INQUIRIES_COLLECTION}/${inquiryId}`;
  try {
    await updateDoc(doc(db, INQUIRIES_COLLECTION, inquiryId), {
      status,
      adminReply,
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
