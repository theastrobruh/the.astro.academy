import { sanitizeDataImageUrl } from './sanitize';

export type ImageUploadKind = 'avatar' | 'banner';

export interface SafeImageUploadResult {
  ok: true;
  dataUrl: string;
  format: 'GIF animado' | 'WebP optimizado' | 'JPEG optimizado';
  sizeKb: number;
}

export interface SafeImageUploadError {
  ok: false;
  error: string;
}

const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const MAX_STATIC_INPUT_BYTES = 5 * 1024 * 1024; // 5 MB raw before canvas downscaling
const MAX_GIF_INPUT_BYTES = 350 * 1024; // 350 KB strict cap for animated GIFs
const MAX_DECODE_DIMENSION = 2400; // Prevent decompression bombs
const MAX_GIF_WIDTH = 900;
const MAX_GIF_HEIGHT = 560;

type DetectedFormat = 'png' | 'jpeg' | 'webp' | 'gif' | 'unknown';

function detectMagicFormat(bytes: Uint8Array): DetectedFormat {
  if (bytes.length < 12) return 'unknown';

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'png';
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'jpeg';
  }

  // GIF87a or GIF89a
  const gifSig = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3], bytes[4], bytes[5]);
  if (gifSig === 'GIF87a' || gifSig === 'GIF89a') {
    return 'gif';
  }

  // WEBP: RIFF....WEBP
  const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  const webp = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
  if (riff === 'RIFF' && webp === 'WEBP') {
    return 'webp';
  }

  return 'unknown';
}

function readFileAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('No se pudo leer el archivo.'));
      }
    };
    reader.onerror = () => reject(new Error('Error leyendo archivo.'));
    reader.readAsDataURL(blob);
  });
}

function loadDecodedImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Imagen inválida o dañada.'));
    img.src = src;
  });
}

function reencodeStaticToCanvas(
  img: HTMLImageElement,
  kind: ImageUploadKind
): { dataUrl: string; format: 'WebP optimizado' | 'JPEG optimizado' } | null {
  const targetW = kind === 'avatar' ? 192 : 760;
  const targetH = kind === 'avatar' ? 192 : 240;

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, targetW, targetH);

  // Center-crop ("cover") into safe dimensions while stripping EXIF/metadata
  const srcRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const dstRatio = targetW / targetH;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (srcRatio > dstRatio) {
    sw = img.naturalHeight * dstRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / dstRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);

  const webpData = canvas.toDataURL('image/webp', 0.84);
  if (webpData.startsWith('data:image/webp;base64,')) {
    const safe = sanitizeDataImageUrl(webpData);
    if (safe) return { dataUrl: safe, format: 'WebP optimizado' };
  }

  const jpgData = canvas.toDataURL('image/jpeg', 0.84);
  const safeJpg = sanitizeDataImageUrl(jpgData);
  if (safeJpg) return { dataUrl: safeJpg, format: 'JPEG optimizado' };

  return null;
}

export async function processSafeImageUpload(
  file: File,
  kind: ImageUploadKind
): Promise<SafeImageUploadResult | SafeImageUploadError> {
  if (!file || typeof file.name !== 'string') {
    return { ok: false, error: 'Archivo no válido.' };
  }

  // Strictly block SVG and non-raster types
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      error: 'Solo se permiten imágenes PNG, JPG, WebP o GIF animados (SVG bloqueado por seguridad).',
    };
  }

  if (file.size === 0) {
    return { ok: false, error: 'El archivo está vacío.' };
  }

  if (file.size > MAX_STATIC_INPUT_BYTES) {
    return {
      ok: false,
      error: 'El archivo supera 5 MB. Reduce su peso antes de subirlo.',
    };
  }

  try {
    const headerSlice = await file.slice(0, 16).arrayBuffer();
    const detected = detectMagicFormat(new Uint8Array(headerSlice));

    if (detected === 'unknown') {
      return {
        ok: false,
        error: 'Formato interno inválido. La extensión no coincide con una imagen real PNG/JPG/WebP/GIF.',
      };
    }

    // Animated GIF path: keep animation intact under strict byte + dimension limits
    if (detected === 'gif') {
      if (file.size > MAX_GIF_INPUT_BYTES) {
        return {
          ok: false,
          error: 'Para mantener la página rápida, los GIF animados deben pesar máximo 350 KB.',
        };
      }
      const rawUrl = await readFileAsDataUrl(file);
      const safeGif = sanitizeDataImageUrl(rawUrl);
      if (!safeGif) {
        return { ok: false, error: 'El GIF excede el límite seguro de almacenamiento.' };
      }

      const img = await loadDecodedImage(safeGif);
      if (img.naturalWidth > MAX_GIF_WIDTH || img.naturalHeight > MAX_GIF_HEIGHT) {
        return {
          ok: false,
          error: `GIF demasiado grande (${img.naturalWidth}×${img.naturalHeight}px). Máximo permitido: ${MAX_GIF_WIDTH}×${MAX_GIF_HEIGHT}px.`,
        };
      }

      return {
        ok: true,
        dataUrl: safeGif,
        format: 'GIF animado',
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
      };
    }

    // Static raster image path (PNG / JPG / WebP): decode, verify bounds, re-encode cleanly via Canvas
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await loadDecodedImage(objectUrl);
      if (
        img.naturalWidth <= 0 ||
        img.naturalHeight <= 0 ||
        img.naturalWidth > MAX_DECODE_DIMENSION ||
        img.naturalHeight > MAX_DECODE_DIMENSION
      ) {
        return {
          ok: false,
          error: `Dimensiones fuera de rango (${img.naturalWidth}×${img.naturalHeight}px). Máximo: ${MAX_DECODE_DIMENSION}px.`,
        };
      }

      const reencoded = reencodeStaticToCanvas(img, kind);
      if (!reencoded) {
        return { ok: false, error: 'No se pudo optimizar la imagen de forma segura.' };
      }

      const approxKb = Math.max(1, Math.round((reencoded.dataUrl.length * 0.75) / 1024));
      return {
        ok: true,
        dataUrl: reencoded.dataUrl,
        format: reencoded.format,
        sizeKb: approxKb,
      };
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return {
      ok: false,
      error: 'No pudimos validar esta imagen. Intenta con otro archivo PNG, JPG, WebP o GIF.',
    };
  }
}
