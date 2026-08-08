/**
 * Client-side OCR for camera-captured descriptive answers, using
 * Tesseract.js (open-source, runs in the browser — no external AI API call
 * or per-request cost).
 *
 * Honesty note: OCR, especially handwriting OCR, inherently relies on a
 * trained recognition model — there's no purely rule-based way to turn
 * pixels into text. What this avoids is calling a paid generative-AI API
 * for grading. Treat OCR accuracy as the weak link: always show the student
 * the raw OCR text before grading so they can fix misreads (a few wrong
 * words can swing the keyword-match score), and prefer typed answers where
 * possible — they'll always be more reliable than photos.
 */
import Tesseract from 'tesseract.js';

export interface OcrResult {
  text: string;
  confidence: number; // 0-100, Tesseract's own mean confidence
}

export async function recognizeCapturedAnswer(imageFileOrDataUrl: File | string, onProgress?: (pct: number) => void): Promise<OcrResult> {
  const { data } = await Tesseract.recognize(imageFileOrDataUrl, 'eng', {
    logger: (m) => {
      if (m.status === 'recognizing text' && onProgress) onProgress(Math.round(m.progress * 100));
    },
  });
  return { text: data.text, confidence: data.confidence };
}

/** Upscale + threshold on a canvas before OCR — meaningfully improves handwriting recognition, no server round-trip. */
export async function preprocessImageForOcr(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = 1.5;
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width * scale;
  canvas.height = bitmap.height * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imageData.data;
  for (let i = 0; i < d.length; i += 4) {
    const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const contrasted = gray > 150 ? 255 : gray < 90 ? 0 : gray;
    d[i] = d[i + 1] = d[i + 2] = contrasted;
  }
  ctx.putImageData(imageData, 0, 0);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob!), 'image/png'));
}
