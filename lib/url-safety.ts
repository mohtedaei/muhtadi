const SAFE_HREF_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);
const RASTER_DATA_IMAGE_RE =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const STREAM_CODE_RE = /^[A-Za-z0-9_-]{3,24}$/;

/**
 * Strips ASCII control characters from untrusted strings.
 */
export function stripControlChars(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, '');
}

/**
 * Validates href destinations used in anchor tags and navigation menus.
 * Allows internal hash links (#...), single-slash relative paths (/..., ./...),
 * and http(s)/mailto links. Rejects javascript:, vbscript:, data:, and protocol-relative //.
 */
export function sanitizeHref(
  url: string | undefined | null,
  fallback = '#'
): string {
  if (typeof url !== 'string') return fallback;
  const cleaned = stripControlChars(url).trim();
  if (!cleaned) return fallback;

  if (
    cleaned.startsWith('#') ||
    cleaned.startsWith('./') ||
    (cleaned.startsWith('/') && !cleaned.startsWith('//'))
  ) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (SAFE_HREF_PROTOCOLS.has(parsed.protocol)) {
      return cleaned;
    }
  } catch {
    return fallback;
  }

  return fallback;
}

/**
 * Validates image URLs rendered in <img> or <Image>.
 * Allows safe relative paths (/..., ./...), http(s) URLs, and strictly raster base64 data URIs.
 * Explicitly blocks data:image/svg+xml and executable schemes.
 */
export function sanitizeImageSrc(
  url: string | undefined | null,
  fallback = ''
): string {
  if (typeof url !== 'string') return fallback;
  const cleaned = stripControlChars(url).trim();
  if (!cleaned) return fallback;

  if (
    cleaned.startsWith('./') ||
    (cleaned.startsWith('/') && !cleaned.startsWith('//'))
  ) {
    return cleaned;
  }

  if (RASTER_DATA_IMAGE_RE.test(cleaned)) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return cleaned;
    }
  } catch {
    return fallback;
  }

  return fallback;
}

/**
 * Validates audio stream codes before interpolation into /api/audio or embed URLs.
 */
export function sanitizeStreamCode(code: string | undefined | null): string {
  if (typeof code !== 'string') return '';
  const trimmed = code.trim();
  return STREAM_CODE_RE.test(trimmed) ? trimmed : '';
}

/**
 * Recursively strips prototype-pollution keys (__proto__, constructor, prototype).
 */
export function stripDangerousKeys<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => stripDangerousKeys(item)) as unknown as T;
  }
  if (input && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        continue;
      }
      out[key] = stripDangerousKeys(val);
    }
    return out as T;
  }
  return input;
}

/**
 * Parses untrusted JSON strings while stripping prototype-pollution keys.
 */
export function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    const parsed = JSON.parse(raw) as T;
    return stripDangerousKeys(parsed);
  } catch {
    return fallback;
  }
}
