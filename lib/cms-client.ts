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
