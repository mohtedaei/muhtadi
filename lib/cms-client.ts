import { DEFAULT_CMS_STATE } from './cms-defaults';
import type { CmsState, IncomingInquiryItem } from './cms-types';

const SNAPSHOT_KEY = 'muhtadi_cms_snapshot_v1';
const PING_KEY = 'muhtadi_cms_ping_v1';
const CHANNEL_NAME = 'muhtadi_cms_channel';
export const CMS_LOCAL_EVENT = 'muhtadi-cms-updated';

export function broadcastCmsUpdate() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PING_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors
  }
  try {
    if ('BroadcastChannel' in window) {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage({ updatedAt: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel errors
  }
  window.dispatchEvent(new Event(CMS_LOCAL_EVENT));
}

export function subscribeCmsUpdates(onUpdate: () => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const handleStorage = (e: StorageEvent) => {
    if (e.key === PING_KEY || e.key === SNAPSHOT_KEY) {
      onUpdate();
    }
  };
  const handleLocal = () => onUpdate();
  const handleFocus = () => onUpdate();

  window.addEventListener('storage', handleStorage);
  window.addEventListener(CMS_LOCAL_EVENT, handleLocal);
  window.addEventListener('focus', handleFocus);

  let channel: BroadcastChannel | null = null;
  try {
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = () => onUpdate();
    }
  } catch {
    channel = null;
  }

  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(CMS_LOCAL_EVENT, handleLocal);
    window.removeEventListener('focus', handleFocus);
    channel?.close();
  };
}

export async function fetchCmsState(): Promise<CmsState> {
  try {
    const res = await fetch('/api/cms', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as CmsState;
      try {
        window.localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(data));
      } catch {
        // Ignore storage errors
      }
      return data;
    }
  } catch {
    // Fallback to local snapshot
  }

  try {
    const raw = window.localStorage.getItem(SNAPSHOT_KEY);
    if (raw) {
      return JSON.parse(raw) as CmsState;
    }
  } catch {
    // Ignore parse errors
  }
  return DEFAULT_CMS_STATE;
}

export async function saveCmsState(state: CmsState): Promise<CmsState> {
  try {
    window.localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
  const res = await fetch('/api/cms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'save', state }),
  });
  const saved = res.ok ? ((await res.json()) as CmsState) : state;
  broadcastCmsUpdate();
  return saved;
}

export async function purgeCmsCache(): Promise<CmsState> {
  const res = await fetch('/api/cms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'purgeCache' }),
  });
  const updated = res.ok ? ((await res.json()) as CmsState) : await fetchCmsState();
  try {
    window.localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  broadcastCmsUpdate();
  return updated;
}

export async function resetCmsDefaults(): Promise<CmsState> {
  const res = await fetch('/api/cms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'resetDefaults' }),
  });
  const updated = res.ok ? ((await res.json()) as CmsState) : DEFAULT_CMS_STATE;
  try {
    window.localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  broadcastCmsUpdate();
  return updated;
}

export async function submitCmsInquiry(
  inquiry: Omit<IncomingInquiryItem, 'status'>
): Promise<CmsState> {
  const res = await fetch('/api/cms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'addInquiry', inquiry }),
  });
  const updated = res.ok ? ((await res.json()) as CmsState) : await fetchCmsState();
  try {
    window.localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  broadcastCmsUpdate();
  return updated;
}

export function formatAuditTimestamp(): string {
  try {
    return new Date().toLocaleString('ar-BH', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return new Date().toISOString();
  }
}
