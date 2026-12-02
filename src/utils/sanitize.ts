export function sanitizeExternalUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

const DATA_IMAGE_REGEX = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const MAX_DATA_IMAGE_CHARS = 520_000;

export function sanitizeDataImageUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_DATA_IMAGE_CHARS) return null;
  if (!DATA_IMAGE_REGEX.test(trimmed)) return null;
  return trimmed;
}

export function sanitizeFilename(raw: string, fallback = 'archivo-astrolab.txt'): string {
  const base = raw
    .trim()
    .replace(/[/\\?%*:|"<>]/g, '-')
    .replace(/\.\.+/g, '.')
    .replace(/^\.+/, '');
  return base.length > 0 ? base.slice(0, 120) : fallback;
}

export function clampText(raw: unknown, maxLen: number, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  return trimmed.slice(0, maxLen);
}
