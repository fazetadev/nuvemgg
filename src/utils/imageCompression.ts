export const MAX_COMPRESSED_BYTES = 1_500_000; // < 1.5 MB
export const MAX_IMAGE_DIMENSION = 1600;
export const MAX_RAW_INPUT_BYTES = 25 * 1024 * 1024;

export interface CompressedProofImage {
  blob: Blob;
  file: File;
  previewUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export function isAllowedImageMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 12) return false;
  // JPEG
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return true;
  // PNG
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
    return true;
  }
  // WebP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return true;
  }
  return false;
}

export function computeTargetDimensions(
  srcWidth: number,
  srcHeight: number,
  maxDim: number = MAX_IMAGE_DIMENSION
): { width: number; height: number } {
  if (srcWidth <= 0 || srcHeight <= 0) {
    return { width: 1, height: 1 };
  }
  const largest = Math.max(srcWidth, srcHeight);
  if (largest <= maxDim) {
    return { width: Math.round(srcWidth), height: Math.round(srcHeight) };
  }
  const scale = maxDim / largest;
  return {
    width: Math.max(1, Math.round(srcWidth * scale)),
    height: Math.max(1, Math.round(srcHeight * scale)),
  };
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('No se pudo procesar la imagen.'));
          return;
        }
        resolve(blob);
      },
      'image/jpeg',
      quality
    );
  });
}

function loadImageElement(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No pudimos leer esta imagen. Prueba con otro archivo.'));
    img.src = objectUrl;
  });
}

export async function compressProofImage(file: File): Promise<CompressedProofImage> {
  if (!file || file.size === 0) {
    throw new Error('El archivo seleccionado está vacío.');
  }
  if (file.size > MAX_RAW_INPUT_BYTES) {
    throw new Error('La imagen es demasiado pesada (máximo 25 MB antes de optimizar).');
  }

  const allowedMime = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const lowerName = file.name.toLowerCase();
  const hasAllowedExt = /\.(jpe?g|png|webp)$/.test(lowerName);
  if (file.type && !allowedMime.includes(file.type.toLowerCase()) && !hasAllowedExt) {
    throw new Error('Formato no permitido. Sube una imagen JPG, PNG o WebP.');
  }

  const headBytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (!isAllowedImageMagicBytes(headBytes)) {
    throw new Error('El archivo no es una imagen JPG, PNG o WebP válida.');
  }

  const rawUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(rawUrl);
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;

    const dimensionSteps = [1600, 1280, 1024];
    const qualitySteps = [0.86, 0.78, 0.7, 0.62, 0.54];

    for (const maxDim of dimensionSteps) {
      const { width, height } = computeTargetDimensions(srcW, srcH, maxDim);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Tu navegador no permite procesar imágenes.');
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      for (const q of qualitySteps) {
        const blob = await canvasToJpegBlob(canvas, q);
        if (blob.size < MAX_COMPRESSED_BYTES) {
          const outName = file.name.replace(/\.[^.]+$/, '') || 'comprobante';
          const outFile = new File([blob], `${outName}.jpg`, {
            type: 'image/jpeg',
            lastModified: Date.now(),
          });
          const previewUrl = URL.createObjectURL(blob);
          return {
            blob,
            file: outFile,
            previewUrl,
            width,
            height,
            sizeBytes: blob.size,
          };
        }
      }
    }

    throw new Error('No pudimos comprimir la captura por debajo de 1,5 MB. Intenta recortarla un poco.');
  } finally {
    URL.revokeObjectURL(rawUrl);
  }
}
